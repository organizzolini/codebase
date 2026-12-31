# 🔀 What a branch changed

`codometer compare --base <ref>` lists what a branch created, updated, deleted
and moved. You declare the things worth listing. It reads both sides through
git, so it needs no build and no saved report.

## Run it

It compares a git repository, so run it in one, on a branch. The test beside
this guide commits the [corpus](../../README.md#the-corpus) to `main` and then
changes it on a branch:

```bash
codometer compare --config <examples>/changes/codometer.config.ts --base main
```

It exits 0 and prints the section below. A comparison that cannot run exits 1
and says why, as [the lookup table](../../AGENTS.md) lists.

## One type for each extent

A type says which files hold an item. Its `extent` says which changes count as
editing that item. These four are in
[`codometer.config.ts`](codometer.config.ts), with a fifth, Stylesheet, that
lists only created and deleted files.

| Type      | Extent        | An item is               | Edited by a change to                          |
| --------- | ------------- | ------------------------ | ---------------------------------------------- |
| Skill     | `folder`      | a folder under `skills/` | anything in the folder                         |
| Interface | `declaration` | an interface             | its own code                                   |
| Utility   | `file`        | a `*.utilities.ts` file  | that file                                      |
| Report    | `stem`        | a `sql/*.sql` file       | it, or a file beside it starting with its name |

One rule comes first: a change only inside a `declaration` item edits that item
alone, not the file, folder or stem around it. That holds even when the
declaration's type gives the change no row.

A `folders` type always has the `folder` extent. A type with a `selector`
defaults to `declaration`, and one without to `file`. A `selector` is an
[esquery](https://github.com/estools/esquery) selector, as in ESLint's
`no-restricted-syntax`.

`**` does not enter folders that start with a dot, so name such a folder in the
glob, as in `.github/**/*.yml`.

## What the branch does

Beside the corpus, `main` holds a `package.json` named `shop`, a skill,
`sql/reporting.down.sql`, and a `typescript/project.json` with its own
`codometer.config.ts`. The branch:

- adds the skill `skills/returns` and the interface `Refund`;
- adds a field to `CatalogItem`, and edits only `reporting.down.sql`;
- deletes `tax.utilities.ts`;
- moves `pricing.utilities.ts` to `orders/`, which rewrites its imports;
- edits `css/theme.css` and `markdown/handbook.md`.

## What prints

| Change     | Type           | What                   | Where        |
| ---------- | -------------- | ---------------------- | ------------ |
| 🟢 Created | 🧭 1 Skill     | `returns`              | `shop`       |
| 🟢 Created | 🔷 1 Interface | `Refund`               | `typescript` |
| 🟡 Updated | 🔷 1 Interface | `CatalogItem`          | `typescript` |
| 🟡 Updated | 📊 1 Report    | `reporting.sql`        | `shop`       |
| 🔴 Deleted | 🧮 1 Utility   | `tax.utilities.ts`     | `typescript` |
| 🔵 Moved   | 🧮 1 Utility   | `pricing.utilities.ts` | `typescript` |

**Also changed:** `css/theme.css`

<details>
<summary>No changes in 1 type</summary>

- 🎨 Stylesheets (created or deleted)

</details>

Reading it:

- **Report is updated** although `reporting.sql` did not change: its stem did.
- **Utility is moved**, not updated: only its place and imports changed.
- **`css/theme.css`** has no row, so it is listed under "Also changed". Its type
  lists only created and deleted stylesheets. A file also goes there when no
  type owns it.
- **Stylesheets** is the one type with no row, so the fold names it, with the
  changes it lists.
- **`handbook.md` and the deleted test** are on `ignore`, so they are nowhere.
  `countsIgnored` lets a skill count, though its `SKILL.md` is markdown.
- **Where** names the project. A file in no project belongs to the root, which
  takes its name from the `package.json` or `project.json` there, else from its
  folder.

A closed "All metrics" fold follows, for the `typescript` project and for
`shop`, the root, which holds the files in no project. There are no bundle sizes, since nothing was built and no `--baseline` was given.

## Link each name

`--pull-request-url` links every name to its file in the pull request's diff.
The `reporting.sql` row becomes this, linked to the file that changed:

```markdown
| 🟡 Updated | 📊 1 Report | [`reporting.sql`](https://github.com/example/shop/pull/1/files#diff-8de7f85e2d78507600ddce432e3402aa854db4c8822d341f35cf6b13ecd0818a) | `shop` |
```

## Next

Back to the
[package guide](../../README.md#gating-a-pull-request-on-it), for wiring all of
this into a pull request.
