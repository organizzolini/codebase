# Configuring coinagerie

A configuration is one default-exported **plain object** in a file such as
`coinagerie.config.ts`, loaded with jiti, so TypeScript works and any field can
be computed. The schema is strict: a misspelled key fails the run, naming the
file. Exporting a function is refused. Every field is optional, but the file is
not: coinagerie never searches for one.

```ts
import { typescriptKeywords } from "@coinagerie/interface";

export default {
  include: ["src/**", "scripts/**"],
  exclude: {
    paths: ["**/*.test.ts", "**/generated/**", "coinagerie.config.ts"],
    words: [...typescriptKeywords, "src", "index"],
  },
  fold: (word) => (word === "configuration" ? "configure" : word),
  unfolded: ["pisces"],
  outputs: [{ path: "README.md", type: "markdown" }],
};
```

## The folder is the root

Paths and globs are relative to the folder holding the configuration, which is
also the folder scanned.

- `include` defaults to every file. Globs use `path.matchesGlob`, where `*` and
  `**` never match a dot-name: name `.github/**` outright.
- `exclude.paths` takes globs matched from the scanned folder; a glob matching
  a folder prunes it. `["dist"]` prunes only the top-level `dist`; write
  `**/dist` for any depth.
- `.gitignore` is honored on top. A glossary destination is never scanned, but
  the configuration file is, so its own keys become words: exclude it by path
  or accept them.

## exclude.words

A list, or a sync or async function returning one (the place to read a parent
glossary, since coinagerie never reads another glossary itself). An entry is a
string or a regular expression.

- Nothing is excluded by default, not even keywords. Spread the lists
  `@coinagerie/interface` exports (`typescriptKeywords`, `pythonKeywords`,
  `sqlKeywords`, `shellKeywords`, `cssKeywords`, `hclKeywords`, `tomlKeywords`,
  `jsonKeywords`, `yamlKeywords`).
- Exclusion runs **after folding**, and entries are lowercased and folded too:
  excluding `service` also covers `services`.
- A string is one word, never split: `"fooBar"` excludes neither `foo` nor
  `bar`.
- A regular expression excludes every word it matches, tested against both the
  lowercase word as written and the folded headword, so write it for lowercase
  or add `i`. `g` and `y` are dropped. Words never hold a separator: in
  `task-001` only `task` remains, while `TASK001` is the one word `task001`.
- An excluded word leaves the glossary, and the next `--write` deletes its
  definition. Exclude a word because it carries no meaning of its own, never
  because its definition is missing or to make a check pass.

## fold and unfolded

`fold(word) => headword` merges words the lemmatizer left apart or repairs a
wrong headword. It runs after plural and inflection folding, must be
synchronous, and must return a non-empty string without whitespace or `*`.

`unfolded` lists words kept exactly as written, for a word that only looks
inflected (`pisces`, `axios`, `nestjs`). It skips all folding and takes
lowercase entries. Prefer it to a `fold` entry mapping the trimmed form back.

## outputs

With none, `measure --format` still prints, and checking or writing is refused.

| Destination                                | Holds                                                               |
| ------------------------------------------ | ------------------------------------------------------------------- |
| `{ type: "markdown", path, description? }` | a block between the `coinagerie:start` and `coinagerie:end` anchors |
| `{ type: "json", path }`                   | the whole file, a flat object sorted by word                        |

A `description` is prose under the heading and may not contain a list item or
an HTML comment line. Two destinations on one file are refused. Destinations
are judged independently, so keep one authoritative destination per scope.

## Flags and shared bases

Each `measure` flag replaces one field for one run: `--include`,
`--exclude-paths`, `--output-json`, `--output-markdown`, `--description`.
`--format json|markdown` prints the words instead of checking. `exclude.words`,
`fold`, and `unfolded` have no flag, so `measure --format markdown` is how to
see the effect of changing them without writing.

Shared choices can live in one module and be spread into each folder's file;
the spread is shallow, so overriding `exclude` replaces all of it. Under a task
runner's cache, declare any file the configuration reads (a parent glossary) as
an input of the check.

## When a run rejects the configuration

The error names the file; the message says what to fix.

| Symptom                                  | Fix                                             |
| ---------------------------------------- | ----------------------------------------------- |
| `expected object, received function`     | export a plain object                           |
| `Unrecognized key: "<name>"`             | fix the misspelled or misplaced field           |
| `Invalid input` at `exclude.words`       | entries must be words or patterns, in a list    |
| `fold must return a non-empty string...` | return a plain headword, synchronously          |
| `Cannot find module`                     | install the package beside the configuration    |
| `Two outputs name a.json`                | give each destination its own file              |
| `A description may not hold a list item` | reword the description                          |
| `Configuration file not found`           | `--config` is relative to the working directory |
