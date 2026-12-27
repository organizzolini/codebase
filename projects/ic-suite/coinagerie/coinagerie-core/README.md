# @coinagerie/core

[![npm](https://img.shields.io/npm/v/@coinagerie/core?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/core)

Coinagerie's analysis: per-language tokenizers and file discovery, word splitting, folding, and exclusion that turn a codebase into a sorted list of headwords.

```bash
npm install @coinagerie/core
```

## Languages

One tokenizer per language behind `(content, path) => string[]`, chosen by
file extension. The keyword lists a configuration spreads into `exclude.words`,
such as `pythonKeywords`, are exported by `@coinagerie/interface`.

| Language   | Extensions                              | Reads                                    |
| ---------- | --------------------------------------- | ---------------------------------------- |
| TypeScript | `.ts .tsx .mts .cts .js .jsx .mjs .cjs` | Names in the compiler's syntax tree      |
| Python     | `.py .pyi`                              | Names, and quoted dictionary keys        |
| SQL        | `.sql`                                  | Names, and quoted identifiers            |
| Shell      | `.sh .bash .zsh .ksh`                   | Names, and quoted array keys             |
| CSS        | `.css`                                  | Selectors, properties, and at-rule names |
| HCL        | `.tf .tfvars .hcl`                      | Names, quoted keys, and block labels     |
| TOML       | `.toml`                                 | Keys and table names, quoted or bare     |
| JSON       | `.json .jsonc`                          | Keys only                                |
| YAML       | `.yaml .yml`                            | Keys only                                |

## Vocabulary

`VocabularyService` lists the files a run scans, tokenizes each with its
language, splits names into words, and folds surface forms into one headword.

## Run

`RunService` is the whole run behind `coinagerie measure`: it takes the working
directory as an argument, loads the configuration, collects the vocabulary, and
prints, checks, or writes the glossary, returning the verdict and the notices
its host should log. `measureDirectories` checks or rewrites many projects in turn, one
verdict apiece, for the Nx plugin; a project that cannot be read fails with the
reason, never throwing, so one failure does not sink the others. Both go through
one private `checkOrWrite`. A refusal is an entry with `failed: true`
(`measureDirectory`) or a verdict with `ok: false` (`measureDirectories`).

## Comparing two refs

`BranchComparisonService.compareReferences` writes out the merge base and the
head (the working tree by default), measures each in its own process
(`./side`), and compares the two: the words created, deleted, moved to other
projects, and redefined. `MeasurementService.measure` is one side of it, and
`ComparisonService.compare` the pure part. `coinagerie-output` renders the
result as markdown.

- A project is a folder holding the configuration at
  `projectConfigurationPath`. A folder whose path holds a `{{placeholder}}` is
  a scaffolding template, not a project.
- A project's words are those its code uses, each with the definition its
  committed glossaries give. An entry the code no longer uses is not a word.
- **Each side is measured with its own configuration**, and its own copies of
  what that imports: a word gets another home by a configuration edit, which
  one side's rules would hide. A project with no configuration on one side has
  no words there. A configuration or glossary that cannot be read is an error
  naming the side and the project.
- A configuration path no project holds on either side is an error, so a
  mistyped one never reads as nothing changed.
- A project is followed to another folder when its name stayed, or when over half
  of its files moved there. Any other is one project deleted and one created,
  though git may see its manifest as renamed.
- Comparing one project finds the same one before the branch as comparing them all.
- Definitions are compared with their white space collapsed.
- A created word's "also in" names every project that had it on both sides,
  and every project not compared whose committed glossary lists it.
- **Both sides use the packages installed now**: a dependency the branch
  upgraded is read at its new version on both sides.

## Test

```bash
nx run coinagerie-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
