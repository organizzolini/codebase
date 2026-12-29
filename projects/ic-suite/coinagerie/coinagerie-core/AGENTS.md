# coinagerie-core

Coinagerie's analysis: tokenizing source files by language, then discovering, splitting, and folding what they hold into a sorted list of headwords. It depends on `@coinagerie/interface`, `@coinagerie/input`, and `@coinagerie/output`, and bundles `@codebase/processes`, which writes the sides of a comparison out.

## Modules

- `run/` — The whole run: `RunService` collects a project's vocabulary and prints, checks, or writes it (`measureDirectory`), or does so for many projects in turn (`measureDirectories`), both through one private `checkOrWrite`. It takes the working directory as an argument, returns the notices its host logs, and the verdict it reports. `measureDirectory` returns a user refusal as an entry with `failed: true`, and `measureDirectories` returns every fault, user or tool, as a verdict with `ok: false`. Only a tool fault in `measureDirectory` throws. A refusal a host raises before any run starts (`--project-configuration-path` missing for several directories) stays with the host.
  - `modules/measurement/` — Reads a project's configuration and the words its code uses (`MeasurementService`), which every operation starts from; `measure` reads every project holding a configuration, with the definitions its glossaries give.
  - `modules/comparison/` — What two measurements differ in (`ComparisonService`, pure). Its `modules/` are `branch-comparison`, which writes two refs out and compares them (`BranchComparisonService`), following moved projects with `ProjectMovesService` of `@codebase/processes`, and `side-measurement`, which measures one of them in the process `src/side.ts` starts.
- `languages/` — Picks the tokenizer for a file by extension (`LanguagesService`).
  - `modules/` — `TypescriptService` (compiler syntax tree), `YamlService` (line-by-line key reader), and `lexical-languages` (`LexicalLanguagesService`), which gathers the grammar-driven tokenizers (`CssService`, `HclService`, `JsonService`, `PythonService`, `ShellService`, `SqlService`, `TomlService`) alongside their shared lexical `scanner`.
- `vocabulary/` — The coinagerie pipeline: from a configuration to the sorted words the code uses (`VocabularyService`).
  - `modules/` — `discovery` lists the files a run scans, `folding` folds a word's surface forms into one headword, and `words` splits names into the words a glossary lists.

## Test

```bash
nx run coinagerie-core:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
