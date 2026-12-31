# Declaring what a change report lists

`codometer compare --base <ref>` lists the items a branch created, updated,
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

| Field                    | Meaning                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `ignore`                 | Optional. Files never counted or listed                                                                       |
| `projects.marker`        | Required. A folder holding a matching file is a project, named after the folder; the root, after its manifest |
| `projects.configuration` | Required. File name of each project's configuration, which measures it. Without one, `--config` covers it     |
| `types`                  | Required. What to list, in report order                                                                       |

## Writing a type

Each type needs a `label` no other type has, a `plural`, an `emoji`, and
exactly one of:

- `files`: globs of the files holding items.
- `folders`: globs of folders, each one item owning all it holds. A `files`
  type lists nothing inside one.

The rest is optional:

| Field           | Meaning                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `selector`      | An [esquery](https://github.com/estools/esquery) selector finding items in TypeScript, JavaScript or HCL. In another language it finds nothing |
| `exclude`       | Globs taken back out of `files` or `folders`                                                                                                   |
| `changes`       | Which of `created`, `updated`, `deleted`, `moved` get a row. All four by default, never empty                                                  |
| `countsIgnored` | Files on `ignore` count for this type, as a skill written in markdown does                                                                     |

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

A change only inside a `declaration` item, of any type, edits no `file`, `stem`
or `folder` item around it, even when its own type gives it no row. Any other
change goes to the file's `file` items, else its `stem` items, else the nearest
`folder` items.

## HCL nodes

TypeScript and JavaScript selectors search
[`oxc-parser`](https://github.com/oxc-project/oxc) trees. HCL has these nodes:

| Node        | Fields                   |
| ----------- | ------------------------ |
| `File`      | `body`                   |
| `Block`     | `kind`, `labels`, `body` |
| `Attribute` | `name`                   |

So `Block[kind='resource']` finds every Terraform resource.

## Naming

An item is called after its folder for a `folders` type, its declaration with a
`selector`, and else its file. A declaration is called by its node's `id`, else
`key`, else `callee`; in HCL, by a block's labels joined with dots or an
attribute's name; with none, by its file. `name` changes that:

| Field             | Meaning                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `name.from`       | `declaration`, `file` or `folder`                                                        |
| `name.selectors`  | Selectors tried first, taking the first value inside the item                            |
| `name.trimSuffix` | An ending to drop                                                                        |
| `name.prefix`     | A selector whose value goes in front, with a dot: from the item's class, else the file's |

## What lands under Also changed

A row accounts for the files declaring its item and the files inside its folder
or stem, whether or not a type matches them. Every other changed file that
`ignore` does not name is listed. One exception: a file that a type reading its
tree (`selector`, `name.selectors`, `name.prefix`) cannot parse is named under
Problems, not here. So a file is listed when:

- no row's item declares or holds it;
- it holds `declaration` items, only code outside them changed, and no other row
  holds it;
- its item's type does not list that kind of change;
- its item stayed in place with only its imports edited, and the item's type
  leaves out `updated` (a changed path still reads as moved);
- its only row says moved, and its code changed beyond its imports.

When a file that matters keeps appearing there, declare a type for it. When it
never matters to a reader, add it to `ignore`.

## What lands under No changes

Every type with no row, in the configured order. A type whose `changes` leaves
some out says which it lists, since any other edit gets no row. A type that
reads a file's tree is missing while a file it reads is under Problems: nobody
can say it did not change.
