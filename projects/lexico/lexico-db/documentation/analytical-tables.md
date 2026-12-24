# Analytical tables

`lexico_analytical` holds DuckLake copies of two tables, `lexemes` and
`inflections`, for the dictionary to filter, group and page. Postgres finds the
text matches in its own tables, so `words`, `word_lexemes` and `translations` are
not copied; the [benchmark](../infrastructure/benchmark/README.md) has the
timings behind that.

## The copies

Each copy has its table's name and every one of its columns. Enum columns, such as
`part_of_speech` and `declension`, are `text`: pg_ducklake cannot read a Postgres
enum, so the ingest stages the rows as text first. A migration that changes a
column of either table changes its copy too.

## The ingest

Migration `1798200000000` marks a change on every write statement to either table.
Its pg_cron job, `ingest_analytical_data/<database>/lexico`, runs each minute and,
when marked, replaces both copies in one transaction. To run it now, use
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
larger.

The mark adds about 0.1 ms to each write statement. A dictionary ingest of 4,065
lexemes wrote 16,229 marks, about 1.6 s of its 50 to 60 s. A literature ingest
writes to neither table until it recounts frequencies, one statement.
