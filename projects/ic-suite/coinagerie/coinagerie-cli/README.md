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
a markdown glossary of them in step with the code. It has two commands:
`measure` checks, writes, or prints the words the code uses now, and `compare`
reports how they changed between two git refs.

```bash
coinagerie measure --config path/to/coinagerie.config.ts                    # exit 1 naming missing and stale words
coinagerie measure --config path/to/coinagerie.config.ts --write            # rewrite every glossary, keeping definitions
coinagerie measure --config path/to/coinagerie.config.ts --format markdown  # print the glossary block, or json
```

`--check` is the default and may be named. `--write` never writes a definition:
a new word is added bare.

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

Name directories to check or write several projects at once, each with the
configuration at the same path inside it. It prints a JSON array of verdicts and
exits 1 when any failed:

```bash
coinagerie measure packages/a packages/b --project-configuration-path coinagerie.config.ts
```

`compare` reports the words created, deleted, moved, and redefined since the
branch left its base, in every project
holding a configuration at that path, or in the directories named:

```bash
coinagerie compare --project-configuration-path coinagerie.config.ts
```

```text
## 🪙 Coinagerie

**Words:** 1 moved (1 undefined) · 1 redefined · 1 created (1 undefined) · 2 deleted

### Moved

- **timeout**: <code>widgets</code> → <code>gadgets</code>
  - before: A wait.
  - after: _undefined_

### Redefined

- **price** in <code>gadgets</code>:
  - before: A cost.
  - after: What a buyer pays.

### Created

- <code>widgets</code> (undefined): **color**

### Deleted

- <code>widgets</code>: **gadget**
- <code>gadgets</code>: **widget**
```

It reads the working tree unless `--head <ref>` names a ref, and writes no
glossary. It exits 0 whatever changed, printing `No words changed.` for no
change, and exits 1 only when it cannot compare. It needs a git repository with
packages installed. Each ref is measured with its own configuration.

| Flag                       | Does                                                         |
| -------------------------- | ------------------------------------------------------------ |
| `--base <ref>`             | compares from where the branch left this ref                 |
| `--head <ref>`             | compares this ref instead of the working tree                |
| `--output <file>`          | writes the report to a file, left empty when nothing changed |
| `--maximum-characters <n>` | shortens the report, saying how many words it left out       |

A word moved to a project you did not name reads as deleted. A project that kept
its name is followed to a new folder, and one renamed is followed to the folder
over half of its files moved to; any other is a project deleted and one created.
Naming the folder a project left compares it where it is now.

Without `--base`, the comparison starts where the branch left origin's default
branch (`origin/HEAD`, which `git remote set-head origin --auto` records), else
`main`. A branch that only origin has can be named without `origin/`. A local
branch of that name wins, even one behind origin's: name `origin/main` to avoid
a stale `main`.

Packages come from the nearest `node_modules` at or above the folder the command
runs in that holds any. Yarn Plug'n'Play fills none, so it is not supported. A
dependency on a package of the repository uses that ref's own copy, the first of
these that applies:

- `file:`, `link:` and `portal:` mean the folder they name.
- A link from the dependent's own `node_modules` to a folder of the repository
  means that folder, whatever the range.
- Otherwise `workspace:` always means the repository's package of that name.
- A version range means the package installed from outside the repository when it
  satisfies the range, else the repository's package of that name whose version
  does. As in npm, `^1.0.0` is not satisfied by a prerelease such as
  `1.2.0-beta.1`, so a package renamed at one is not followed.
- `npm:` and `catalog:` are followed only through what is installed.

Both refs are measured at once, each with a heap of 30% of the memory there is,
a container's limit included. What other programs already use is not counted, so
on a busy machine set a smaller one, which each gets:
`NODE_OPTIONS=--max-old-space-size=<megabytes>`.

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
