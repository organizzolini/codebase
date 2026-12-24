# Analytical tables

`lexico_analytical` holds DuckLake copies of three tables: `lexemes` and
`inflections`, for the dictionary to filter, group and page, and
`lexeme_embeddings`, for it to search by meaning. Postgres finds the text
matches in its own tables, so `words`, `word_lexemes` and `translations` are not
copied; the [benchmark](../infrastructure/benchmark/README.md) has the timings
behind that.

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

## The ingest

Migration `1798200000000` marks a change on every write statement to `lexemes`
or `inflections`, and `1798300000000` to `lexeme_embeddings`.
Its pg_cron job, `ingest_analytical_data/<database>/lexico`, runs each minute and,
when marked, replaces the three copies in one transaction. To run it now, use
[`ingest-analytical-data`](../../../common/persistence/README.md#ingesting-analytical-data).
A restore with triggers disabled leaves no mark, so run `ingest-analytical-data`
after it, which copies without needing one.

pg_ducklake's maintenance worker can commit while an ingest runs, which fails that
run. Its marks remain, so the next minute retries.

## Measured

A full dictionary does not exist yet, so this is a slice of real data repeated:
1,758 scraped lexemes 28 times and 4,033 manual ones once, 53,257 lexemes and as
many inflections. It ran on 2026-12-23 in a container limited to 2 CPUs and 1 GB,
on a 4-core machine.

| Measure | Result |
| --- | --- |
| One ingest, five runs in fresh sessions | 0.36 to 0.48 s |
| Peak resident memory of the backend | 137 MB |
| Copies on disk | 1.2 MB lexemes, 1.7 MB inflections |
| Heap tables with indexes | 21 MB lexemes, 10 MB inflections |

Repeated text compresses better than real text, so a real dictionary's copies are
larger. These figures are from before the meaning vectors; the
[benchmark](../infrastructure/benchmark/README.md#search-by-meaning) has theirs.

The mark adds about 0.1 ms to each write statement. A dictionary ingest of 4,065
lexemes wrote 16,229 marks, about 1.6 s of its 50 to 60 s. A literature ingest
writes to neither table until it recounts frequencies, one statement.
