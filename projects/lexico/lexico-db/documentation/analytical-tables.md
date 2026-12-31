# Analytical tables

<!-- cspell:words Āfrica Verus -->

`lexico_analytical` holds DuckLake copies for two pages. For the dictionary:
`lexemes` and `inflections`, to filter, group and page, and `lexeme_embeddings`,
to search by meaning. For the library:
[`texts`, `authors` and `works`](#the-library). Postgres finds the dictionary's
text matches in its own tables, so `words`, `word_lexemes` and `translations` are
not copied; the [benchmark](../infrastructure/benchmark/README.md) has the
timings behind that.

## The copies

The `lexemes` and `inflections` copies each have its table's name and every one of its columns. Enum columns, such as
`part_of_speech` and `declension`, are `text`: pg_ducklake cannot read a Postgres
enum, so the ingest stages the rows as text first. A migration that changes a
column of either table changes its copy too.

## Meaning vectors

`lexico.lexeme_embeddings` holds one vector of `EMBEDDING_DIMENSIONS` (512)
numbers per lemma, with the model that made it and a hash of the text it was made
from. Its copy holds `lexeme_id`, `model` and `embedding`, and only for lemmas
that are not soft-deleted, through the view
`lexico_analytical.lexeme_embeddings_source`. Deleting a lemma deletes its vector
with it. `lexico.query_embeddings` caches the vector of each searched query and
model, and is not copied.

**A search compares a query vector only with copies of the same `model`.** While
a model changes, both models' vectors are present, one per lemma, and a similarity
across models means nothing.

A search compares them with `list_cosine_similarity(embedding, cast(lower($1) as
real[]))`, the vector bound as `[…]` text, and no index.

The copy's row groups are held to 8,192 rows, or an ingest of a full dictionary's
vectors passes its memory. The option is set for the database's whole DuckLake
catalogue, so it also holds for the other copies, and outlives a rebuilt table.

## The library

| Copy      | One row for each                           | Key    |
| --------- | ------------------------------------------ | ------ |
| `texts`   | Readable text, whose `type` is not `book`  | `id`   |
| `authors` | Author                                     | `slug` |
| `works`   | Topmost text, with its author's properties | `slug` |

Each is fed by its `<table>_source` view of live rows. A soft-deleted author or
text takes every text under it along, and a text with no author is left out, as
the library never showed one. A work is the topmost text above a text, or the
text itself. `works` and `authors` also hold those with no readable text.

- **A text names its author and work by slug**, `author_slug` and `work_slug`.
  Its `era` is its author's, repeated so that texts can be grouped by it. In
  `works` the author's columns start with `author_`, but for `era`.
- **Slugs are kebab-case**, written by `lexico_analytical.kebab_slugs`. Only a
  text's own `slug` is not: it is the Reader's link, with its `/`.
  `collection`, `province`, `inscription_type` and `material` each have a
  `_slug` column beside the written value.
- **A slug drops accents and splits ligatures**: `Āfrica` is `africa`, and
  `Cæsar` is `caesar`. Any other character that is not a letter from a to z or a
  digit becomes a `-`.
- **No two values share a slug, of one kind or of two**, since the query menu tells
  them apart by slug alone. Two of one kind that would share one each end in a
  hash of the kind and value, as `lapis-marmor-1ae0114e` does for the material
  `lapis / marmor`. Across kinds the first keeps it, in this order: author, work,
  collection, province, inscription type, material. The author `tertullian` keeps
  that slug, and a work that would share it is `tertullian-546270eb`.
- **No value has a slug the library's attribute catalog uses**: `any`, `other`, an
  attribute, an era, or anything that starts with `about-`, as its groups do. Such
  a value ends in its hash too. `kebab_slugs` lists them, so a new attribute or era
  must be added there by a migration.
- **A value with no letter from a to z and no digit left is the hash alone.**
- **A slug can change, or come to mean another value**, as values arrive and leave.
  When two materials share `x`, both take a suffix, and when one goes, the other
  becomes `x`. A new author `x` takes the slug from a work.
- **A blank title is copied as the last part of the text's slug, in words**:
  `ovid/art-of-love/` as `Art Of Love`. So no work or text has a blank heading.
- **`title_sort_key` orders titles by number**, so "Book 2" comes before
  "Book 10": the lowercase title, each number padded to 9 digits.
  - A whole word that is a Roman numeral below 500 counts as a number, in any case,
    so "Liber Ix" comes before "Liber X". So do the additive forms, with four of `I`,
    `X` or `C` in a row: `Iiii`, `Viiii`, `Xxxx`, `Lxxxx`, `Cccc`. A Latin word that
    is also a numeral, such as "vi", is read as one.
  - A lone `L`, `C`, `D` or `M` stays as it is, being an abbreviation more often
    ("L Verus"). So does any word from `D` or `M`, since "Di" and "Mi" are Latin.
  - A Latin ordinal from `primus` to `duodecimus`, ending in -us, -a or -um, counts
    straight after `liber`, `pars` or `commentarius`: "Liber Nonus" comes before
    "Liber Decimus". So do `prior`, as 1, and `posterior`, as 2. Elsewhere they
    stay, since "Quintus" is also a name.
  - `libri` before a number sorts as `liber`, so "Libri Xi Xiii" comes between
    "Liber X" and "Liber Xvi".
- **An empty `province`, `inscription_type` or `material` is copied as null.**

The views call Postgres functions that DuckDB lacks. They work because each view
has an enum column, `era`, so the ingest stages its rows in Postgres first. Keep
one in any view that calls a function.

The procedure runs with `jit` off. Postgres misjudges the size of the texts' view
and would compile it, which takes longer than it saves.

## The ingest

Migration `1798200000000` marks a change on every write statement to `lexemes`
or `inflections`, `1798300000000` to `lexeme_embeddings`, and `1798600000000` to
`texts` or `authors`.
Its pg_cron job, `ingest_analytical_data/<database>/lexico`, runs each minute and,
when marked, replaces every copy in one transaction. To run it now, use
[`ingest-analytical-data`](../../../common/persistence/README.md#ingesting-analytical-data).
A restore with triggers disabled leaves no mark, so run `ingest-analytical-data`
after it, which copies without needing one.

**The ingest empties each copy with `DELETE`, not `TRUNCATE`.** Readers see the
former rows until it commits, and [do not wait for it](#waiting-for-an-ingest). A
`TRUNCATE` would lock them out until the commit. Migration `1798600000000` makes
that change to the procedure.

**Reads of a copy do wait while the ingest rebuilds it**: with `--replace`, or when
a copy's files are lost. A rebuild puts a new table in the old one's place, which
locks readers out until the commit.

pg_ducklake's maintenance worker can commit while an ingest runs, which fails that
run. Its marks remain, so the next minute retries.

## Measured

### The dictionary

A full dictionary does not exist yet, so this is a slice of real data repeated:
1,758 scraped lexemes 28 times and 4,033 manual ones once, 53,257 lexemes and as
many inflections. It ran on 2026-12-23 in a container limited to 2 CPUs and 1 GB,
on a 4-core machine.

| Measure                                 | Result                             |
| --------------------------------------- | ---------------------------------- |
| One ingest, five runs in fresh sessions | 0.36 to 0.48 s                     |
| Peak resident memory of the backend     | 137 MB                             |
| Copies on disk                          | 1.2 MB lexemes, 1.7 MB inflections |
| Heap tables with indexes                | 21 MB lexemes, 10 MB inflections   |

Repeated text compresses better than real text, so a real dictionary's copies are
larger. These figures are from before the meaning vectors and the library; the
[benchmark](../infrastructure/benchmark/README.md#search-by-meaning) has theirs.

The mark adds about 0.1 ms to each write statement. A dictionary ingest of 4,065
lexemes wrote 16,229 marks, about 1.6 s of its 50 to 60 s. A literature ingest
writes to neither dictionary table until it recounts frequencies, one statement,
but marks each write to `texts` and `authors`.

### The library

Measured on 2026-12-30 on a 4-core machine, in containers limited to 2 CPUs and
3 GB. "Without" copies the dictionary's three tables, "with" all six.

Much of the data is made up:

- **21,655 texts**: 1,655 real ones and 20,000 made-up inscriptions.
- **501,655 texts**: the same, with each made-up inscription repeated 24 times
  more. That is about the size of the real inscription source, which could not be
  reached.
- **The dictionary**, in both: 53,000 made-up lexemes and as many inflections, with
  no meaning vectors.

One ingest, five runs each in fresh sessions, with nothing else running:

| Measure | 21,655 texts, without | 21,655 texts, with | 501,655 texts, without | 501,655 texts, with |
| --- | --- | --- | --- | --- |
| Time | 0.32 to 0.33 s | 0.68 to 0.70 s | 0.33 to 0.38 s | 7.3 s |
| Peak resident memory of the backend | 103 MB | 130 MB | 107 MB | 243 MB |

The peak counts the shared buffers the backend touched, 133 MB of the 243.

A literature import of one author, Justinian, with 51 texts and 955,605 words, ran
twice each way at 21,655 texts, while the job ran each minute. This was measured
when the ingest still emptied the copies with `TRUNCATE`:

| Measure | Without | With |
| --- | --- | --- |
| The import | 82.8 and 83.4 s | 82.5 and 85.9 s |
| One run of the job | 0.42 to 0.47 s | 0.69 to 0.76 s |

So the copies did not measurably slow the import. No import was measured at 501,655
texts: there, a job that runs each minute would spend about 7 s of it copying for
as long as the import writes texts.

#### Waiting for an ingest

One connection counted the dictionary's copies over and over, and another the
library's, while three to five ingests of all six copies ran. This is the longest
single read in any run, before and after `DELETE` replaced `TRUNCATE`:

| Longest read | 21,655 texts, before | 21,655 texts, now | 501,655 texts, before | 501,655 texts, now |
| --- | --- | --- | --- | --- |
| Dictionary | 579 ms | 60 ms | 7,063 ms | 54 ms |
| Library | 399 ms | 40 ms | 6,899 ms | 41 ms |

With no ingest running, a read took 7 to 13 ms at the median and 64 ms at most. So
before, a read could wait for the whole ingest, the dictionary's too, and now no
wait shows. A rebuild was not measured; expect its reads to wait as before.
