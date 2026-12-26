# @coinagerie/cli

[![npm](https://img.shields.io/npm/v/@coinagerie/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/cli)

**Keep a glossary of the words your codebase uses.**

```bash
npm install --save-dev @coinagerie/cli
```

```bash
npx @coinagerie/cli measure --config coinagerie.config.ts
```

## Usage

`coinagerie` lists the words a codebase uses — every identifier, object key,
enum member, folder name, and file name, split into lowercase words — and keeps
a markdown glossary of them in step with the code.

```bash
coinagerie measure --config path/to/coinagerie.config.ts                    # exit 1 naming missing and stale words
coinagerie measure --config path/to/coinagerie.config.ts --write            # rewrite every glossary, keeping definitions
coinagerie measure --config path/to/coinagerie.config.ts --format markdown  # print the glossary block, or json
```

`--check` is the default and may be named. `--write` never writes a definition:
a new word is added bare.

Name directories to check or write several projects at once, each with the
configuration at the same path inside it. It prints a JSON array of verdicts and
exits 1 when any failed:

```bash
coinagerie measure packages/a packages/b --project-configuration-path coinagerie.config.ts
```

`compare` reports the words created, deleted, moved, and redefined since the
branch left `main` (or `--base <ref>`), in every project or in the directories
named. It exits 0 whatever changed:

```bash
coinagerie compare --project-configuration-path coinagerie.config.ts --output words.md
```

`--head <ref>` compares a ref instead of the working tree, and
`--maximum-characters <n>` bounds the report. `--output` leaves the file empty
when nothing changed.

`--config` is required: coinagerie never searches for or assumes a
configuration file, and a `measure` of one project without it exits 1. The folder the configuration
file sits in is the root the run scans:

```ts
export default {
  exclude: { paths: ["**/*.test.ts"] },
  include: ["src/**"],
  outputs: [
    {
      description: "Words this project uses.",
      path: "README.md",
      type: "markdown",
    },
  ],
};
```

Every `.gitignore` git would honor is honored, and the files a run writes are
never scanned. A glossary block that cannot be fully parsed is never written.

## Start

```bash
nx run coinagerie-cli:start
```

## Test

```bash
nx run coinagerie-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
