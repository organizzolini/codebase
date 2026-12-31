# 🚰 Lexico Ingestion

**Where the dictionary comes from.** A NestJS command-line application that
scrapes, parses, and loads the sources behind
[Lexico](../lexico-web/README.md) into the schema defined by
[lexico-db](../lexico-db/README.md).

## Quick Start

```bash
cp configuration/.env.default configuration/.env      # Database connection
nx run lexico-cli:start                               # Creates the tables first
```

Every command applies the pending
[migrations](../lexico-db/README.md#migrations) as it starts, `--help` included,
so back up a database that holds data before running a newer version against it.

The default command is the root pipeline. It runs all five stages over
everything, in the order below, and asks nothing, so it can be left alone. Give
a stage's flag as `false` to skip it:

```bash
nx run lexico-cli:start -- --wikipedia=false --library-sources=false
```

A stage or library source that fails is logged, and the later ones still run
over what is already stored. The run then exits with an error naming each one,
to run again [by itself](#individual-stages). A full run takes hours, so keep a Mac
awake through it, plugged in with its lid open:

```bash
caffeinate -i pnpm exec nx run lexico-cli:start
```

| Stage flag          | Ingests                                    |
| ------------------- | ------------------------------------------ |
| `--wikipedia`       | Wiktionary pages                           |
| `--dictionary`      | Dictionary entries, forms, and inflections |
| `--library-sources` | The upstream sources each work came from   |
| `--library`         | The library of works                       |
| `--literature`      | Lines and tokens of each text              |

No command writes files, so each runs from a read-only disk. Failures go to the
log, each naming the item, with the error's stack and causes where there are any.

## Individual stages

Every stage is also its own command, addressable as a `start` configuration:

```bash
nx run lexico-cli:start:dictionary -- --start=a --end=c
nx run lexico-cli:start:wiktionary -- --start=participle/amans
nx run lexico-cli:start:wiktionary
nx run lexico-cli:start:clear
```

| Command                                        | Source                                                                  |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `dictionary`                                   | Dictionary entries, built from the stored Wiktionary pages              |
| `embeddings`                                   | Meaning vectors of each lemma's translations; [below](#meaning-vectors) |
| `wiktionary`                                   | Wiktionary pages, stored in `wiktionary_pages`                          |
| `perseus`                                      | The Perseus Digital Library                                             |
| `latin-library`                                | The Latin Library                                                       |
| `corpus-scriptorum-ecclesiasticorum-latinorum` | CSEL, the ecclesiastical Latin corpus                                   |
| `epigraphik-datenbank-clauss-slaby`            | EDCS, the Latin inscription database                                    |
| `library`                                      | Each work as Markdown, stored in `library_texts`                        |
| `literature`                                   | Lines and tokens of the texts in `library_texts`                        |
| `clear`                                        | Empties ingested tables so a run can start clean                        |

Each lemma stores how often its spellings occur in the library. `dictionary`
and `literature` (with or without `--relink`) recount this after their last
write, as does `clear` when it empties the literature and keeps the dictionary.
A run that skips a failing page or text still recounts; a run that fails does
not, so run it again.

`wiktionary` fetches every page in its range and adds or replaces each row as it
arrives; a page that fails to fetch, or has no Latin section, keeps the stored
copy. A category listing that fails to fetch, or a page that cannot be saved,
stops the run, so no later position is logged past the gap. A run that stores none
of its pages also fails, once it ends. `dictionary` reads the stored pages in order of lowercase word. It saves each
word whole or not at all. A word that fails is logged, and the translations that
name it keep their `{*word*}` marker. Words naming each other are the exception:
one saved while the word it names is still being ingested drops that marker and
copies nothing until its own turn re-reads its page. A run that ends before that
turn leaves it so until a later run covers the word.

A database that is lost, refuses connections or cannot write stops `dictionary`,
`library` and `literature` at once, and the run fails: restart at the last
position it logged. A failure of one page's, file's or text's own data is logged,
and the run goes on.

Both take `--start` and `--end`, ends included, and log each position as they
reach it, so a stopped run continues with `--start` at the last one logged. A
`dictionary` position is a word. A `wiktionary` position is `<category>/<word>`,
such as `participle/amans`, over the categories `comparative`, `lemma`,
`participle` and `superlative` in that order; a word alone bounds all four.

`perseus`, `latin-library`, `corpus-scriptorum-ecclesiasticorum-latinorum` and
`epigraphik-datenbank-clauss-slaby` store what they scrape in `library_sources`,
which `library` reads. Each fetches everything in its range and adds or replaces
each row as it arrives; a file that fails to fetch keeps the stored copy, while a
listing that fails to fetch, or a row that cannot be saved, stops the run. A run
that stores none of what it fetches also fails, once it ends; for `latin-library`
that counts the pages under the listing, as the listing pages are stored first. They take `--start` and
`--end`, ends included, and log each position in that form.
Paths are compared byte by byte, and a bound need not name one.

| Command                                        | Position                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `perseus`                                      | A file's path in its repository, such as `data/phi0474/phi013/…`                |
| `corpus-scriptorum-ecclesiasticorum-latinorum` | A file's path in its repository                                                 |
| `latin-library`                                | An author page's path, such as `cato.html` or `addison/index.html`              |
| `epigraphik-datenbank-clauss-slaby`            | A record number, counted from 0; records are read and stored in chunks of 1,000 |

`latin-library` always reads the index and category pages, which name the author
pages, then everything linked from the author pages in its range.

```bash
nx run lexico-cli:start:latin-library -- --start=cato.html --end=ennius.html
```

`library` turns the stored files, and the Open Greek and Latin texts committed
under `data/library/open-greek-and-latin`, into one row a text of
`library_texts`. `literature` reads that table.

The Latin Library has two names. Its command, and `library_sources.source`, call
it `latin-library`; `library_texts.source`, `--provider` and `library`
positions call it `thelatinlibrary`.

| Command      | Position                   |
| ------------ | -------------------------- |
| `library`    | `<source>/<author>/<path>` |
| `literature` | `<author>/<path>`          |

Both take `--start` and `--end`, ends included, and log positions. Positions are
compared byte by byte, as one string. `library` logs one for every 500 texts it
saves; `literature` logs each text, and writes it whole or not at all.

```bash
nx run lexico-cli:start:library -- --start=perseus/cicero --end=perseus/cicero0
```

A source that `library` fails to load stores and removes nothing. The other
sources still run, and the command then fails, naming each one that failed.

`library` also removes a stored text in its range that its source no longer
produces, but none under `--text`. A work page or file that is known but unusable
(missing, blank, or an XML file cut off) keeps its stored text, and any nested
under it. When the lost names cannot be known (an unreadable file or record, a
category page listing no author, an author page with no works and no text, or a
source giving no text at all), it removes none of that source's texts. The warning
names the inputs, and removal stays off until they are fixed.

`--author` limits removal to that author. It does not remove an author the source
no longer produces at all: only a run without `--author` does.

`--provider` on `library`, and every filter on `literature`, is validated: an
unknown value fails the run. `--author` and `--text` on `library` are taken as
given. An omitted `--provider`, `--author` or `--text` on either command is asked
for only when standard input is a terminal; otherwise, and under `--all`, it is
"All". A cancelled
prompt, like any error a command throws, exits non-zero. `clear` likewise needs
`--dictionary` or `--literature` without a terminal.

## Losing stored data

`wiktionary_pages`, `library_sources` and `library_texts` hold what the scrapers
fetched, so losing them means scraping again. `clear` does not touch them. These
do:

- `nx run lexico-db:sync` with `--mode replace` overwrites all three with the
  source database's rows.
- `nx run lexico-db:migration:revert` of the migration that created them drops
  all three, rows included.
- A page a site answers with status 200 but that holds only a notice, such as
  "down for maintenance", overwrites the stored text. Once `library` and
  `literature` run, readers see the notice.

## Meaning vectors

`embeddings` makes the vectors that search by meaning reads. It is not a stage
of the pipeline: run it once, after an import has finished.

```bash
nx run lexico-cli:start:embeddings
```

It embeds each live lemma's translations, joined with semicolons and cut at a whole
translation to 8,000 characters (one longer translation alone is cut short), and skips a lemma whose stored vector was made
from the same text by the same model. A lemma left with no translations loses
its vector. Each request of 500 lemmas is saved before the next, so a stopped
run continues where it left off. A full dictionary takes about 110 requests and
6 minutes, of the 1,000 requests a day OpenRouter allows the key. When the day's
requests are spent, run it again tomorrow. That count lives in one process, so
a rerun before the real window ends can instead reach OpenRouter's own limit,
which is retried and then fails.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_EMBEDDING_MODEL`, a model that
returns 512 numbers, in `configuration/.env` or the environment. No other
command needs them. **The translations are sent to a hosted model**
(OpenRouter).

To change the model, run this with the new one, then switch the API to it. Each
new vector replaces the old one, and a search compares only vectors of one
model, so search by meaning finds less and less from the start of the run, and
nothing between its end and the switch.

## Running in the cluster

The `lexico-cli` workflow runs one step as a Job that writes `lexico_staging`, or
`lexico_production` when `environment` is `production`.
Start it from Actions, then **lexico-cli**, then **Run workflow**, or with:

```bash
gh workflow run lexico-cli.yml -f step=dictionary -f start=a -f end=c
```

To start one from a shell instead, or copy staging onto production, see
[Ingest and Copy Data in the Cluster](../../../infrastructure/README.md#ingest-and-copy-data-in-the-cluster).

`step` is `wiktionary`, `dictionary`, `perseus`, `latin-library`,
`corpus-scriptorum-ecclesiasticorum-latinorum`,
`epigraphik-datenbank-clauss-slaby`, `library` or `literature`. `start` and
`end` are optional [positions](#individual-stages) of that step; `dictionary`
takes words. `clear` and `embeddings` are not offered.

A green run means the Job was created, not that it finished: its summary lists
the commands that follow it. One Job runs at a time, so a run is refused while
another is unfinished.

Read a failed run's log before starting another: the next run removes the Job
and its logs, which the cluster also deletes after a day.

- **It stopped partway**, as when it lost the database or ran out of memory:
  start the same step with the last position it logged as `start`, and the same
  `end`. This finds that position:

  ```bash
  kubectl logs -n lexico -l job-name=lexico-cli-kubernetes-job --tail=-1 | grep "Reached position" | tail -1
  ```

- **It reached its end and then failed**, saying that nothing of a source was
  stored, or naming library sources that failed: fix the cause, then run it again
  with the same `start` and `end`. The last position is past what it missed.

## Moving data between databases

This application does not copy tables between databases. The database
package's command line does. Its README has the
[export and import commands for all of Lexico's tables](../../common/persistence/README.md#moving-the-lexico-dictionary),
which leave out `wiktionary_pages`, `library_sources` and `library_texts` unless
you add them, keep the dump in this project's `data/` directory, where `*.dump` is
gitignored, and documents
[every option](../../common/persistence/README.md#moving-data-between-databases).

`import --clean` runs without asking, so run `import --dry-run` with the same
options first.

## How it works

Each source has its own module under `src/modules/`, holding the fetcher, the
parser for that source's markup, and the mapping into entities. HTML is parsed
with [cheerio](https://cheerio.js.org) and wiki markup through mdast, so a
change to one site's layout is contained to one module.

Nothing here defines the schema. Entities and migrations come from
[`@codebase/lexico-db`](../lexico-db/README.md), so the
shape ingestion writes and the shape the application reads cannot drift.

## Start

```bash
nx run lexico-cli:start
```

## Test

```bash
nx run lexico-cli:vitest
```

## Development

```bash
nx run lexico-cli:typecheck
nx run lexico-cli:lint-codebase --configuration=write
```

## Related

- 🐺 [lexico-web](../lexico-web/README.md) — the web application
- 📖 [lexico-db](../lexico-db/README.md) — the schema this writes to
- 🎨 [presentation](../../common/presentation/README.md) — the interface

## License

MIT — see [LICENSE](../../../LICENSE).

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../../configuration/ic-suite/conformetry-templates/nestjs-command-project) conformetry template.
