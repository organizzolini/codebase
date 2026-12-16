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

| Language   | Extensions                               | Reads                                      |
| ---------- | ---------------------------------------- | ------------------------------------------ |
| TypeScript | `.ts .tsx .mts .cts .js .jsx .mjs .cjs`  | Names in the compiler's syntax tree        |
| Python     | `.py .pyi`                               | Names, and quoted dictionary keys          |
| SQL        | `.sql`                                   | Names, and quoted identifiers              |
| Shell      | `.sh .bash .zsh .ksh`                    | Names, and quoted array keys               |
| CSS        | `.css`                                   | Selectors, properties, and at-rule names   |
| HCL        | `.tf .tfvars .hcl`                       | Names, quoted keys, and block labels       |
| TOML       | `.toml`                                  | Keys and table names, quoted or bare       |
| JSON       | `.json .jsonc`                           | Keys only                                  |
| YAML       | `.yaml .yml`                             | Keys only                                  |

## Vocabulary

`VocabularyService` lists the files a run scans, tokenizes each with its
language, splits names into words, and folds surface forms into one headword.

## Run

`RunService` is the whole run behind the `collect` command: it takes the working
directory as an argument, loads the configuration, collects the vocabulary, and
prints, checks, or writes the glossary, returning the verdict and the notices
its host should log. `batch` judges or rewrites many projects in turn, one
verdict apiece, for the Nx plugin; a project that cannot be read fails with the
reason, never throwing, so one failure does not sink the others. Both paths
judge through one private method. A refusal is an entry with `failed: true`
(`collect`) or a verdict with `ok: false` (`batch`).

## Test

```bash
nx run coinagerie-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
