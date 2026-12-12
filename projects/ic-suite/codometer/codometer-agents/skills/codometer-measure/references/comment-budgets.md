# Codometer comment budgets

`comment` counts blocks that broke the selector's maxima, and a `limits[]`
entry against `custom.<label>` turns that count into a gate:

```ts
custom: [
  { comment: { language: "yaml", maximumWords: 128 }, label: "YAML Comment Budget" },
  { comment: { kind: "class", maximumLines: 24 }, label: "Class Comment Budget" },
],
limits: [{ metric: "custom.YAML Comment Budget", value: 0 }],
```

| Field               | Default               | Meaning                                                                     |
| ------------------- | --------------------- | --------------------------------------------------------------------------- |
| `language`          | every language        | One of `css`, `hcl`, `python`, `shell`, `sql`, `toml`, `typescript`, `yaml` |
| `kind`              | a plain comment block | A declaration kind's JSDoc-style comment                                    |
| `maximumCharacters` | not measured          | Characters per block, markers and newlines included                         |
| `maximumLines`      | not measured          | Lines per block                                                             |
| `maximumWords`      | not measured          | Words of prose per block, markers stripped                                  |
| `severity`          | `fail`                | `fail` stops the run; `warn` reports                                        |

`instances` names each breaching block's `file` and 1-indexed `line`. Rules:

- **No inheritance.** "Every language at 128 words except shell at 256" is one
  selector per language. A newly supported language is not gated until named.
  `CODOMETER_COMMENT_LANGUAGES` from `@codometer/configuration` lists them.
- **The three maxima are independent and never defaulted.** A block can be in
  a line budget and over a word one; an omitted field is simply not measured.
- **The budget is per block, never file-wide.** A blank line ends a block, a
  trailing comment is never part of the block above, and a `#!` shebang is not
  a comment.
- **Prefer words over characters** where a linter already enforces a column
  limit. JSDoc is ungated unless a `kind` selector is declared.
- **Parser accuracy varies.** CSS, Python (`tokenize`), YAML, and
  TypeScript/JavaScript use real parsers; shell, TOML, SQL, and HCL use a line
  scanner that reads a `#` or `--` inside a string as a comment. HCL accepts
  `#`, `//`, and `/* */`. Python's comments need a runnable interpreter, else
  they go unmeasured.
