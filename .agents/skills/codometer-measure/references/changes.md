# Declaring what a change report lists

`codometer changes --base <ref>` lists the items a branch created, updated,
deleted and moved. You declare what counts as an item under `changes`, in the
configuration `--config` names. Without that entry the command is refused.

```ts
const codometerConfiguration = {
  format: "markdown",
  changes: {
    ignore: ["**/*.md", "**/*.test.ts"],
    projects: {
      marker: "**/package.json",
      configuration: "codometer.config.ts",
    },
    types: [
      {
        label: "Skill",
        plural: "Skills",
        emoji: "🧭",
        folders: "skills/*",
        countsIgnored: true,
      },
      {
        label: "Interface",
        plural: "Interfaces",
        emoji: "🔷",
        files: "packages/**/*.ts",
        selector: "TSInterfaceDeclaration",
      },
      {
        label: "Utility",
        plural: "Utilities",
        emoji: "🧮",
        files: "packages/**/*.utilities.ts",
      },
      {
        label: "Report",
        plural: "Reports",
        emoji: "📊",
        files: "sql/*.sql",
        exclude: ["**/*.down.sql"],
        extent: "stem",
      },
    ],
  },
};

export default codometerConfiguration;
```

Globs match paths from the repository root. `**` does not enter folders that
start with a dot, so name such a folder, as in `.github/**/*.yml`.

## The entry

| Field                    | Meaning                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `ignore`                 | Files never counted or listed                                                                            |
| `projects.marker`        | A folder holding a matching file is a project, named after the folder                                    |
| `projects.configuration` | File name of each project's configuration, which measures it. Without one, the `--config` file covers it |
| `types`                  | What to list, in report order                                                                            |

## Writing a type

Each type needs a `label` no other type has, a `plural`, an `emoji`, and
exactly one of:

- `files`: globs of the files holding items.
- `folders`: globs of folders, each one item owning all it holds. A `files`
  type lists nothing inside one.

The rest is optional:

| Field           | Meaning                                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `selector`      | An [esquery](https://github.com/estools/esquery) selector finding items in TypeScript, JavaScript or HCL |
| `exclude`       | Globs taken back out of `files` or `folders`                                                             |
| `changes`       | Which of `created`, `updated`, `deleted`, `moved` get a row. All four by default, never empty            |
| `countsIgnored` | Files on `ignore` count for this type, as a skill written in markdown does                               |

## Choosing an `extent`

`extent` says which edits count as editing an item. A `folders` type always has
the `folder` extent and takes no `extent`, `selector`, `name.selectors` or
`name.prefix`.

| `extent`      | Choose it when the item is | Edited by a change to                          | Default           |
| ------------- | -------------------------- | ---------------------------------------------- | ----------------- |
| `declaration` | a piece of code in a file  | its own code                                   | with a `selector` |
| `file`        | a whole file               | that file                                      | without one       |
| `folder`      | its whole directory        | anything in the file's folder                  |                   |
| `stem`        | a file and its companions  | it, or a file beside it starting with its name |                   |

`declaration` needs a `selector`.

## Naming

An item is called after its folder for a `folders` type, its declaration with a
`selector`, and else its file. `name` changes that:

| Field             | Meaning                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `name.from`       | `declaration`, `file` or `folder`                                                        |
| `name.selectors`  | Selectors tried first, taking the first value inside the item                            |
| `name.trimSuffix` | An ending to drop                                                                        |
| `name.prefix`     | A selector whose value goes in front, with a dot: from the item's class, else the file's |

## What lands under Also changed

Each changed file that no listed row accounts for and `ignore` does not name.
So a file ends up there when:

- no type matches it;
- it holds `declaration` items and none of them has a row, because only code
  outside them changed;
- its item's type does not list that kind of change;
- its only row says moved, and its code changed beyond its imports.

A file holding an item with any other row is accounted for, whatever else in it
changed.

When a file that matters keeps appearing there, declare a type for it. When it
never matters to a reader, add it to `ignore`.

## Without `--base`

`codometer changes --baseline <directory>` needs no `changes` entry. It prints
an older report: each project's `codometer-report.json` compared with the copy
under that directory. With `--base`, `--baseline` is read for bundle sizes only.
