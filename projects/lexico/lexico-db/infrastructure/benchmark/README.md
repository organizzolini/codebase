# Dictionary search benchmark

<!-- cspell:words celer fortun habe puell puellam puellamque quelea tabul -->

`nx run lexico-db:benchmark` times the searches of the `/dictionary` page on
DuckLake (spec #3556, task #3573). It copies a loaded Lexico database, which it
only reads, into a throwaway analytical Postgres (2 CPUs, 3 GB, the
`analytical.conf` settings) in its own compose project on port 5441.

## Decision: two steps

**Postgres finds the matches with its own indexes, and DuckDB filters, groups and
pages them.** One step, DuckDB alone, misses the target of a warm p95 under
500 ms at a full dictionary's row counts: _puellamque_ takes 2.0 to 2.4 s, and
_bellun_ and _love_ 0.5 to 0.7 s. Two steps stay at or under 95 ms.

Read those figures with their limits:

- They ran in 1 GB with a 96 MB query cap, the settings of the day. The container
  has since grown to 3 GB and the cap to 384 MB.
- The Postgres step ran as the container's administrator, over copied heap
  tables with the indexes in [indexes.sql](indexes.sql).
- One step was timed with one DuckLake thread. The fastest form found with two
  threads took 1.1 to 1.3 s for _puellamque_; _bellun_ and _love_ were not tried
  that way.
- Postgres alone, in a separate check on the same rows that is not tabled here,
  answered the same searches in 36 to 103 ms and filter and group in 17 ms. The
  maintainer chose to keep the copies for filters and groups.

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

Milliseconds, for what one call costs: in two steps the Postgres statement, then
in every form `begin` through `commit` with `AnalyticalIngestService.query`'s settings and
bound values. _First_ is a new session's first call, so it includes DuckDB
starting. Median and p95 are over the 10 warm calls after it, so the p95 is the
slowest of them. _Peak_ is the backend's peak resident memory in MB. Both sets
ran on a 4-core machine at a load of 0.85 to 3.4, the benchmark's own work included.

_matches_ and _similar_ are `text matches` and `text is similar to`, over lemmas,
forms and translations. _matches_ filters to nouns; groups are by declension.
The last row filters and groups with no search.

| Search                     | Term         | Lexemes, slice  | First | Median | p95 | Peak | Lexemes, full     | First | Median |  p95 | Peak |
| -------------------------- | ------------ | --------------- | ----: | -----: | --: | ---: | ----------------- | ----: | -----: | ---: | ---: |
| one step: matches, page    | _am_         | 172             |   103 |     42 |  44 |   79 | 4789              |   256 |    229 |  307 |   89 |
| one step: matches, page    | _puellamque_ | 4               |   221 |    135 | 174 |   82 | 112               |  1736 |   1743 | 2395 |  107 |
| one step: matches, page    | _bellun_     | 6               |   147 |     72 |  87 |   80 | 168               |   564 |    446 |  537 |  102 |
| one step: matches, page    | _love_       | 17              |   163 |     69 |  79 |   80 | 476               |   531 |    482 |  594 |   97 |
| one step: matches, groups  | _am_         | 172 in 6 groups |   105 |     52 |  60 |   79 | 4789 in 6 groups  |   256 |    218 |  273 |   92 |
| one step: matches, groups  | _puellamque_ | 4 in 2 groups   |   214 |    152 | 177 |   81 | 112 in 2 groups   |  1907 |   1921 | 2325 |  110 |
| one step: matches, groups  | _bellun_     | 6 in 4 groups   |   134 |     66 |  95 |   81 | 168 in 4 groups   |   431 |    462 |  507 |  109 |
| one step: matches, groups  | _love_       | 17 in 5 groups  |   175 |     70 |  89 |   80 | 476 in 5 groups   |   528 |    483 |  564 |  100 |
| one step: similar, page    | _am_         | 0               |    96 |     39 |  45 |   74 | 0                 |   341 |    298 |  332 |   90 |
| one step: similar, page    | _puellamque_ | 6               |   199 |    129 | 164 |   79 | 168               |  1787 |   1825 | 2002 |  107 |
| one step: similar, page    | _bellun_     | 19              |   121 |     59 |  80 |   78 | 532               |   603 |    557 |  614 |  102 |
| one step: similar, page    | _love_       | 0               |   120 |     51 |  62 |   75 | 0                 |   715 |    607 |  698 |   94 |
| two steps: matches, page   | _am_         | 172             |    97 |     25 |  37 |   73 | 4789              |   152 |     77 |   88 |  116 |
| two steps: matches, page   | _puellamque_ | 3               |    88 |     24 |  34 |   74 | 84                |   123 |     48 |   51 |  110 |
| two steps: matches, page   | _bellun_     | 6               |    98 |     21 |  28 |   73 | 168               |   132 |     66 |   80 |  108 |
| two steps: matches, page   | _love_       | 17              |    92 |     25 |  30 |   73 | 476               |    95 |     41 |   48 |  102 |
| two steps: matches, groups | _am_         | 172 in 6 groups |    85 |     30 |  39 |   75 | 4789 in 6 groups  |   151 |     83 |   95 |  117 |
| two steps: matches, groups | _puellamque_ | 3 in 2 groups   |   101 |     28 |  37 |   76 | 84 in 2 groups    |   104 |     55 |   65 |  114 |
| two steps: matches, groups | _bellun_     | 6 in 4 groups   |   110 |     28 |  37 |   76 | 168 in 4 groups   |   147 |     70 |   74 |  112 |
| two steps: matches, groups | _love_       | 17 in 5 groups  |    95 |     27 |  37 |   76 | 476 in 5 groups   |   103 |     44 |   49 |  107 |
| two steps: similar, page   | _am_         | 0               |   103 |     14 |  24 |   68 | 0                 |    90 |     30 |   36 |   80 |
| two steps: similar, page   | _puellamque_ | 5               |    98 |     20 |  24 |   72 | 140               |   106 |     45 |   49 |  106 |
| two steps: similar, page   | _bellun_     | 19              |   112 |     20 |  26 |   71 | 532               |   128 |     56 |   62 |  107 |
| two steps: similar, page   | _love_       | 0               |    76 |     18 |  23 |   69 | 0                 |    97 |     30 |   34 |   95 |
| filter and group           |              | 558 in 6 groups |    80 |     18 |  22 |   69 | 14787 in 6 groups |    64 |     19 |   28 |   75 |

## Through the API

The warm p95 in milliseconds of the `/dictionary` queries (task #3582) at the
full row counts: a page of 50, and the slowest of 10 warm runs, timed at the
API's service without HTTP, in a throwaway container of 2 CPUs and 1 GB, at a
load of 2.3 to 3.8. Postgres finds text matches; DuckDB does everything else.
**Bold** misses the 500 ms target.

| `dictionaryLemmas`                                  |              All parts |           No parts |
| --------------------------------------------------- | ---------------------: | -----------------: |
| `forms contains` _a_, _am_, _bell_                  |  **752**, **540**, 375 |  **683**, 466, 146 |
| `text matches` _am_, _puellamque_, _bellun_, _love_ |     342, 218, 234, 260 | 218, 140, 193, 144 |
| the same, nouns only                                | **507**, 335, 342, 298 | 349, 199, 222, 187 |
| `text is similar to` the same terms                 |      17, 382, 364, 264 |  20, 271, 296, 243 |
| `translation contains` _love_                       |                    308 |                207 |
| part of speech is noun                              |                    169 |                 52 |
| no filter                                           |                    143 |                 87 |

| `dictionaryLevel`                                           |                p95 |
| ----------------------------------------------------------- | -----------------: |
| part of speech, frequency, or a noun's gender or declension |         at most 84 |
| declension of nouns, `text matches` the four terms          | 300, 201, 197, 190 |
| first letter, `text matches` _am_                           |                347 |

`forms contains` with one or two letters can take over half a second because it
matches a large part of the dictionary: _a_ alone matches 45,088 of the 53,257
lemmas.

### On the shared query builder

Median milliseconds before and after the dictionary moved onto the query builder
of `@codebase/persistence` (task #3987), measured on 2026-12-25 over HTTP on a
4-core machine: 15 warm calls each, the two APIs taking turns call by call.
The data is 1,188 lemmas scraped from Wiktionary, 40 times each, and 4,033 manual
ones: 51,553 lemmas and 774,900 word links. 346 queries returned the same lemmas,
order, matches and totals from both.

| Query                           | Before | After |
| ------------------------------- | -----: | ----: |
| Group by first letter           |     38 |    40 |
| Group by frequency              |     53 |    48 |
| Group by declension             |     50 |    54 |
| No gender                       |    106 |    94 |
| `text matches` _amor_           |    183 |   172 |
| `text matches` _puellamque_     |    150 |   134 |
| `text is similar to` _bellun_   |    225 |   242 |
| `forms contains` _a_            |    335 |   355 |
| `translation contains` _love_   |    241 |   236 |
| The search box, _love_          |    407 |   405 |
| The same, grouped by declension |    428 |   423 |
| No filter                       |    104 |    96 |
| Sorted by frequency             |     94 |    87 |
| Sorted by lemma, page 3         |     95 |    89 |
| Lemmas under three headings     |     54 |    47 |
| Two genders and two frequencies |    103 |    69 |

## Search by meaning

Task #3588: can `means` (spec #3556) stay under a warm p95 of 500 ms? **Yes at
512 numbers a vector, not at 1,024.** The benchmark gives each of the 53,257
lemmas a random unit vector, so these figures say nothing about what `means`
finds. Each statement ([means](means)) takes the closest 200 lemmas of one model
with no index, from a `lexeme_embeddings` shaped as the real copy is, joined to
`lexemes`: all of them, nouns only, counted by part of speech, and a page of 50.

Measured as the other searches are, except that a run also frees DuckLake's
memory before its commit, as `AnalyticalIngestService.query` does. Milliseconds and MB. The
first four figures are from one whole run on 2026-12-24 at a load of 0.6 to 1.3.
_Loaded_ is the p95 of an earlier whole run, without the model filter, while
other work shared the machine, at a load of 0.9 to 5.5.

| Numbers | Statement   | First | Median |     p95 | Peak | Loaded p95 |
| ------: | ----------- | ----: | -----: | ------: | ---: | ---------: |
|     256 | closest 200 |   222 |    169 |     221 |  138 |        283 |
|     256 | nouns only  |   216 |    166 |     196 |  136 |        289 |
|     256 | by part     |   258 |    175 |     206 |  139 |        332 |
|     256 | page of 50  |   227 |    162 |     197 |  137 |        405 |
|     512 | closest 200 |   383 |    325 |     359 |  204 |        469 |
|     512 | nouns only  |   333 |    265 |     300 |  206 |    **629** |
|     512 | by part     |   356 |    345 |     384 |  202 |    **536** |
|     512 | page of 50  |   401 |    302 |     344 |  196 |    **577** |
|   1,024 | closest 200 |   741 |    658 | **710** |  289 |    **813** |
|   1,024 | nouns only  |   580 |    550 | **629** |  284 |    **924** |
|   1,024 | by part     |   664 |    676 | **758** |  257 |    **859** |
|   1,024 | page of 50  |   719 |    688 | **739** |  291 |    **696** |

| Numbers | On disk | Ingest       |
| ------: | ------: | ------------ |
|     256 |   55 MB | 0.5 to 0.8 s |
|     512 |  110 MB | 1.0 to 1.5 s |
|   1,024 |  219 MB | 2.1 to 2.6 s |

- **512 is the decision for a quiet machine, not a busy one.** Its p95 stayed at
  or under 389 ms in every run of this part alone, at loads of 0.9 to 6. Whole
  runs on a busy machine took it past 500 ms: to 629 ms above, and to 890 ms at
  a load near 8, where 256 reached 559 ms. 1,024 missed in every run.
- **The cap held.** Every statement ran under the 384 MB DuckDB limit, and no
  backend's resident memory passed 291 MB.
- **DuckLake 1.1.0 has no fixed-size array.** A `FLOAT[3]` column fails with
  `unsupported type`. A Postgres `real[]` column is stored as a list, and
  inserting from one works.
- **The statements use `list_cosine_similarity`**, the same measure. A statement
  Postgres parses cannot name an array's length, so `array_cosine_similarity`
  finds no matching function. Through `ducklake.query`, casting each list to an
  array was no faster at 1,024 (0.69 to 0.79 s against 0.59 to 0.69 s).
- **The query vector is bound as text**, `[0.1,…]`, and read by
  `cast(lower($1) as real[])`. `ducklake.query` takes no bound value.
- **The ingest must shrink the row groups.** At its 256 MB, inserting 512 or
  1,024 numbers a lemma into a new table runs out of memory. With
  `parquet_row_group_size` 8192 all three sizes fit. DuckLake refuses the option
  on a table made in the same transaction, which is how a migration makes one and
  how the ingest rebuilds a lost one, so migration `1798300000000` sets it for
  the database's whole DuckLake catalogue.
- That option costs the other searches nothing that shows. In two whole runs with
  it and two without, at full row counts, every two-step p95 was 31 to 123 ms
  with it and 32 to 101 ms without.

## How the two forms differ

- **Similarity.** One step uses Damerau-Levenshtein distance. Two steps use what
  today's search uses: `pg_trgm` candidates, then Levenshtein distance. The
  trigram threshold drops some near spellings: for _puellamque_ it misses
  _quelea_ (two edits from _puellam_), so it finds 3 nouns, not 4.
- **The same rules otherwise**: lemma 1, form 0.9, enclitic 0.8, lemma prefix
  0.7, similar 0.4 less 0.1 an edit; translation 1, prefix 0.8, part or stem 0.6.
  No cap on rows. A term of under 3 letters has no similar tier. The host left
  after an enclitic is matched by prefix and similarity too, as today.
- **Nothing is left out.** Today's Latin search drops lemmas with no translation
  and its English search drops proper nouns; neither form here does.
- **Macrons.** Text is compared lower-cased, without stripping macrons. The API
  strips them from translations, which keep them.

## What was tried to keep one step

Times are for _puellamque_ on the full row counts, one step's page unless said
otherwise, at a load of 1.4 to 1.9. These were ad hoc statements that the
benchmark does not run. _Unchanged_ is [matches-page.sql](queries/matches-page.sql)
as it is, timed without `begin` or `commit`.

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
