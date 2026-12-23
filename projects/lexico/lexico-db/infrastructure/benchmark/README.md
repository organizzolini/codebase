# Dictionary search benchmark

<!-- cspell:words celer fortun habe puell puellam puellamque quelea tabul -->

`nx run lexico-db:benchmark` times the searches of the `/dictionary` page on
DuckLake (spec #3556, task #3573). It copies a loaded Lexico database, which it
only reads, into a throwaway analytical Postgres at pod size (2 CPUs, 1 GB, the
`analytical.conf` settings) in its own compose project on port 5441.

## Decision: two steps

**Postgres finds the matches with its own indexes, and DuckDB filters, groups and
pages them.** One step, DuckDB alone, misses the target of a warm p95 under
500 ms at a full dictionary's row counts: _puellamque_ takes 2.7 to 3.0 s, and
_bellun_ and _love_ 0.8 to 1.0 s. Two steps stay at or under 121 ms.

So the analytical copies need `lexemes` and `inflections`, not `words`,
`word_lexemes` or `translations` (#3576).

## Data

- **Slice.** Real data scraped from Wiktionary on 2026-12-23 with
  `lexico-cli wiktionary`, then `dictionary` and the repository's library texts
  (169,706 tokens). Lemma ranges, each from the prefix to the prefix followed by
  _z_: _puell_, _bell_, _am_ (cut off after 5 minutes), _lup_, _fortun_,
  _tabul_, _sine_, _voc_, _cant_, _laud_, _port_, _fer_, _ab_, _que_, _habe_,
  _bon_, _celer_, _duo_, _hic_, _Rom_ and _amo_; also _su_ to _suc_, _gr_ to
  _gre_ and _ma_ to _mag_.
- **Slice rows.** 5,791 lexemes (1,758 scraped, 4,033 manual, mostly Roman
  numerals) and 5,791 inflections, 36,645 words, 39,059 word links and 6,506
  translations. The 27 translations without a lexeme are not copied.
- **Full row counts.** Wiktionary's category "Latin lemmas" held 46,339 pages.
  The slice's 1,635 scraped pages gave 1,758 lexemes, so a full dictionary has
  about 49,800 scraped lexemes. `BENCHMARK_COPIES=28` repeats the scraped rows
  28 times and the manual ones once: 53,257 lexemes, 915,630 words, 982,952 word
  links and 72,008 translations.
- **A copied row is a repeat of a real one.** It has its own ids and links and
  unchanged text. It measures scanning cost, not how a full dictionary matches:
  every count under "full" is the slice's matches, repeated.
- **Repeats flatter DuckDB.** It stores repeated text as a dictionary and can
  evaluate a function once per distinct value. In the files of the default copy
  order, `words.data` is not encoded that way, so the largest scan is timed
  fairly; `lexemes.lemma` and `translations` are, so one step's scans of those
  are cheaper here than on a real dictionary.

## Timings

Milliseconds. _First_ is the session's first run; median and p95 are over the 10
warm runs after it, so the p95 is the slowest of them. _Peak_ is the backend's
peak resident memory in MB. Each run sends its statements with bound values, the
last one in the transaction `queryAnalytical` uses. Both sets ran on a 4-core
machine at a load of 0.95 to 1.47, the benchmark's own work included.

_matches_ and _similar_ are `text matches` and `text is similar to`, over lemmas,
forms and translations. _matches_ filters to nouns; groups are by declension.
The last row filters and groups with no search.

| Search                     | Term         | Lexemes, slice  | First | Median | p95 | Peak | Lexemes, full     | First | Median |  p95 | Peak |
| -------------------------- | ------------ | --------------- | ----: | -----: | --: | ---: | ----------------- | ----: | -----: | ---: | ---: |
| one step: matches, page    | _am_         | 172             |    78 |     49 |  60 |   78 | 4789              |   338 |    324 |  396 |   88 |
| one step: matches, page    | _puellamque_ | 4               |   199 |    155 | 158 |   83 | 112               |  2498 |   2560 | 2677 |  107 |
| one step: matches, page    | _bellun_     | 6               |    84 |     70 |  76 |   81 | 168               |   560 |    698 |  775 |  101 |
| one step: matches, page    | _love_       | 17              |    88 |     70 |  74 |   80 | 476               |   647 |    620 |  811 |   96 |
| one step: matches, groups  | _am_         | 172 in 6 groups |    88 |     53 |  55 |   79 | 4789 in 6 groups  |   354 |    323 |  398 |   91 |
| one step: matches, groups  | _puellamque_ | 4 in 2 groups   |   187 |    161 | 176 |   82 | 112 in 2 groups   |  2795 |   2660 | 2806 |  111 |
| one step: matches, groups  | _bellun_     | 6 in 4 groups   |    89 |     72 |  80 |   83 | 168 in 4 groups   |   746 |    685 |  789 |  107 |
| one step: matches, groups  | _love_       | 17 in 5 groups  |   113 |     75 |  86 |   81 | 476 in 5 groups   |   612 |    694 |  751 |   99 |
| one step: similar, page    | _am_         | 0               |    54 |     36 |  42 |   75 | 0                 |   386 |    405 |  438 |   90 |
| one step: similar, page    | _puellamque_ | 6               |   168 |    141 | 147 |   80 | 168               |  2893 |   2884 | 3008 |  106 |
| one step: similar, page    | _bellun_     | 19              |    71 |     63 |  77 |   80 | 532               |   905 |    842 |  961 |  102 |
| one step: similar, page    | _love_       | 0               |    88 |     48 |  67 |   76 | 0                 |   914 |    834 |  973 |   93 |
| two steps: matches, page   | _am_         | 172             |    45 |     18 |  18 |   74 | 4789              |   139 |    109 |  111 |  115 |
| two steps: matches, page   | _puellamque_ | 3               |    56 |     16 |  17 |   75 | 84                |   104 |     67 |   85 |  108 |
| two steps: matches, page   | _bellun_     | 6               |    42 |     19 |  20 |   74 | 168               |   166 |    115 |  118 |  107 |
| two steps: matches, page   | _love_       | 17              |    45 |     18 |  37 |   74 | 476               |    76 |     45 |   47 |  101 |
| two steps: matches, groups | _am_         | 172 in 6 groups |    52 |     23 |  25 |   76 | 4789 in 6 groups  |   135 |    110 |  111 |  117 |
| two steps: matches, groups | _puellamque_ | 3 in 2 groups   |    47 |     20 |  21 |   77 | 84 in 2 groups    |   117 |     74 |  100 |  113 |
| two steps: matches, groups | _bellun_     | 6 in 4 groups   |    47 |     21 |  23 |   76 | 168 in 4 groups   |   146 |    116 |  121 |  113 |
| two steps: matches, groups | _love_       | 17 in 5 groups  |    54 |     21 |  23 |   76 | 476 in 5 groups   |    79 |     50 |   52 |  106 |
| two steps: similar, page   | _am_         | 0               |    36 |     12 |  14 |   68 | 0                 |    74 |     29 |   31 |   80 |
| two steps: similar, page   | _puellamque_ | 5               |    38 |     14 |  16 |   72 | 140               |    88 |     56 |   77 |  105 |
| two steps: similar, page   | _bellun_     | 19              |    38 |     16 |  17 |   71 | 532               |   128 |    104 |  106 |  105 |
| two steps: similar, page   | _love_       | 0               |    36 |     14 |  15 |   69 | 0                 |    56 |     30 |   31 |   94 |
| filter and group           |              | 558 in 6 groups |    25 |     13 |  13 |   69 | 14787 in 6 groups |    23 |     15 |   17 |   75 |

## How the two forms differ

- **Similarity.** One step uses Damerau-Levenshtein distance. Two steps use what
  today's search uses: `pg_trgm` candidates, then Levenshtein distance. The
  trigram threshold drops some near spellings: for _puellamque_ it misses
  _quelea_ (two edits from _puellam_), so it finds 3 nouns, not 4.
- **The same rules otherwise**: lemma 1, form 0.9, enclitic 0.8, lemma prefix
  0.7, similar 0.4 less 0.1 an edit; translation 1, prefix 0.8, part or stem 0.6.
  No cap on rows. A term of under 3 letters has no similar tier. The host left
  after an enclitic is matched by prefix and similarity too, as today.

## What was tried to keep one step

Times are for _puellamque_ on the full row counts, one step's page unless said
otherwise, at a load of 1.4 to 1.9.

| Change                                                                            | Effect                                                                             |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Unchanged                                                                         | 2.4 s                                                                              |
| `ducklake.threads = 2` (the project role may set it; `duckdb.threads` it may not) | 1.3 s                                                                              |
| `case` so the length bound runs before the distance                               | 2.1 s; 1.1 s with 2 threads                                                        |
| One subquery computing each word's distance once                                  | 3.5 s, slower                                                                      |
| Words stored sorted by length, filtered on a stored length                        | 0.4 s, not real: sorting put the repeats together, so they were dictionary-encoded |
| Length bound before `damerau_levenshtein` (one term, words alone)                 | 2.6 s to 1.65 s                                                                    |
| One cross join of the two terms, not a scan each (words alone)                    | 1.9 s against 2.4 s for one scan with `or`                                         |
| Prefix as a range, not `starts_with` (words alone)                                | 87 ms to 79 ms                                                                     |
| `lower()` on each word (words alone)                                              | 42 ms to 77 ms                                                                     |

Sorting words by length cannot save much on real words either: 67% of them have
the 5 to 12 letters that _puellamque_ and _puellam_ allow, so at most a third
could be skipped.

## What the ingest and the API must know

- **pg_ducklake cannot read a Postgres enum column.** An `insert` into DuckLake
  from one fails with `Invalid PhysicalType for GetTypeIdSize`, even through
  `::text` or a view. `lexemes.part_of_speech` and the `inflections` attributes
  are enums, so the ingest must stage them as text in Postgres first (a table or
  materialized view). Virtual columns copy; `tsvector` columns cannot.
- **`stem()` does not load without network access**: DuckDB tries to download its
  `fts` extension. Two steps need no stems in DuckDB, as Postgres matches them.
  One step would need them stored: a virtual column
  `translate(strip(to_tsvector('english', data))::text, '''', '')` works.
- **A statement that reads DuckLake runs wholly in DuckDB.** A DuckDB function
  such as `damerau_levenshtein` needs a Postgres declaration on the search path
  ([functions.sql](functions.sql)), and Postgres functions such as
  `to_tsvector` are not there.
- **A bound value can reach DuckDB without a type**, which fails with
  `Could not convert DuckDB type: UNKNOWN`. Pass it through a function, such as
  `lower($1)`; an integer is `cast(lower($1) as integer)`.

## Running it

```bash
nx run lexico-db:benchmark
BENCHMARK_COPIES=28 nx run lexico-db:benchmark
```

It needs Docker, `psql`, the root `.env` and the `persistence-postgres:local`
image (`nx run persistence:postgres-image:build`). The source is the database
that `LEXICO_POSTGRES_HOST`, `_PORT`, `_DATABASE`, `_USERNAME`, `_PASSWORD` and
`_SCHEMA` name, by default the local `lexico_development`; with a full
dictionary there, leave `BENCHMARK_COPIES` at 1.

Other variables: `BENCHMARK_WARM_RUNS` (default 10), `BENCHMARK_PORT` (5441),
`BENCHMARK_OUT` (`output/lexico-benchmark`, which gets `summary.md`,
`results.csv` and `facts.txt`) and `BENCHMARK_KEEP=1` to keep the container. A
run takes under a minute for the slice and about four at the full counts.
