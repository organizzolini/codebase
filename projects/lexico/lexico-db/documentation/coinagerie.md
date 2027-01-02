<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **admin**: The throwaway benchmark server's superuser, named by the root `.env`, as whom `benchmark.sh` loads and times.
- **alphabetical**: The lexeme column lists sort by: its lemma in lower case, without macrons, ligatures or a leading hyphen.
- **analytical**: The `lexico_analytical` schema of DuckLake copies of the dictionary and the library, built by migrations from `1798200000000` on and, in a throwaway database, by the benchmark's `ingest.sql`.
- **archaic**: Era value for the earliest period of Latin, one of the author era enum values.
- **awk**: The `awk` program, which `benchmark.sh` uses to reduce psql's timings and result rows to the summary table.
- **bellun**: A misspelling of _bellum_, one of the four terms the dictionary search benchmark times.
- **benchmark**: The timing of dictionary search on a loaded database, `nx run lexico-db:benchmark`, in `infrastructure/benchmark/`.
- **cardinality**: The function that counts a vector's numbers, in the check on its dimensions.
- **collate**: The SQL clause that names the collation text is compared by. The
  word index of `wiktionary_pages` compares by bytes, under `"C"`, in
  `1798400000000-migration.ts`, as `WiktionaryPagesService` queries it.
- **conjunction**: Part-of-speech value for conjunctions, stored in the lexemes part_of_speech enum with the other word classes.
- **cosine**: Cosine similarity, how near two embeddings point, by which `means` ranks lemmas.
- **csel**: Collection value for the Corpus Scriptorum Ecclesiasticorum Latinorum editions, one of the text collection enum values.
- **damerau**: First name in Damerau-Levenshtein distance, the edit distance counting a swap of neighbours as one edit.
- **deactivate**: To stop pg_cron running a job on its own, as the analytical tests do before running its command themselves.
- **definer**: Part of Postgres's `SECURITY DEFINER`: the function marking a change runs as its owner, so any role that writes a source table can mark it.
- **degree**: Comparison degree value, comparative, positive, or superlative, stored in the forms and inflections degree enums.
- **deletable**: Name of the PostgresqlDeletableEntity base class from @codebase/persistence, which gives every entity soft-delete columns.
- **dictionary**: The src/modules/dictionary module, whose child modules hold the Word, Lexeme, Form, Inflection, and Translation entity classes.
- **dimension**: One of the numbers of a meaning vector; `EMBEDDING_DIMENSIONS` says how many each holds.
- **disambiguator**: Numeric lexeme column that, together with lemma, makes each dictionary entry unique and tells homographs apart.
- **du**: The `du` program, which `benchmark.sh` uses to size the DuckLake files.
- **ducklake**: The table format, by pg_ducklake, that holds the analytical copies as Parquet files.
- **ecclesiastical**: Pronunciation variant value for Ecclesiastical Latin, one of classical, ecclesiastical, or vulgar in the enum.
- **edition**: The printed edition a text comes from, recorded on the texts table with its editors, publisher, and print year.
- **epilogue**: What a timed run does after its statement and before its commit.
- **immutable**: Postgres volatility of a function whose result depends only on its arguments, as `benchmark.copied_id` is declared.
- **imperial**: Era value for the Imperial period of Latin, one of the author era enum values.
- **ingest**: Copying the heap rows into their DuckLake tables, done by the pg_cron job of `lexico_analytical`, or by the benchmark's `ingest.sql`.
- **inscription**: An epigraphic text from the EDCS database, stored as its own child text under its province with its find-spot, type, and material.
- **jit**: Postgres's compiling of a query as it runs, which `1798600000000-migration.ts` turns off for the ingest procedure.
- **letter**: The first letter of a lemma, held by the firstLetter lexeme column without macrons or case.
- **levenshtein**: The count of one-letter edits between two spellings, which `similar` search allows one or two of.
- **lexeme**: The Lexeme entity, a lexical entry joined to words, which holds part of speech, etymology, and lemma.
- **literature**: The literature module: Author, Text, Line, and Token entities that tie classical texts to dictionary words.
- **love**: The English term the dictionary search benchmark times, matched against translations.
- **ltrim**: The Postgres function that drops a lemma's leading hyphen from its `alphabetical` key.
- **material**: Column on the texts table holding what an inscription is made of, such as stone or bronze.
- **median**: The middle warm run's time, reported for each benchmarked search.
- **medieval**: Era value for the Medieval period of Latin, one of the author era enum values.
- **ne**: The `-ne` enclitic, one of the suffixes `decompose` in `benchmark.sh` splits off a search term.
- **neo**: First word of the Neo-Latin era value, one of the author era enum values.
- **nullif**: The SQL function that copies an empty province, type or material as null, in `1798600000000-migration.ts`.
- **pause**: Deactivating a pg_cron job, which cancels its current run, before a test runs the job's command; `pauseCronJob` does it.
- **perfect**: Tense enum value for perfect verb forms, also one of the three non-finite tenses.
- **perseus**: Collection value for the Perseus Digital Library texts, one of the text collection enum values.
- **pgoption**: Part of `PGOPTIONS`, the libpq variable that makes the benchmark's source connection read only.
- **plainto**: Part of `plainto_tsquery`, the Postgres function that turns plain text into a full-text query.
- **plpgsql**: The Postgres procedural language of the benchmark's helper functions.
- **prologue**: The statements `AnalyticalIngestService.query` runs before its query, repeated by `prologue` in `benchmark.sh`.
- **pronunciation**: Entity holding a lexeme's classical, ecclesiastical, or vulgar sound variants and transcriptions, one row per variant.
- **psql**: The Postgres command-line client the benchmark loads and times through.
- **puellamque**: _puellam_ with the enclitic _-que_, one of the four terms the dictionary search benchmark times.
- **recognise**: Spelling used in recognisedWordCount, the number of a text's tokens linked to a dictionary word.
- **rf**: The `rm -rf` flags with which `benchmark.sh` removes its temporary folder.
- **sb**: The `du -sb` flags that give the DuckLake folder's size in bytes.
- **scrap**: Part of _scraped_: the rows ingested from Wiktionary, not the manual lexemes, which `ingest.sql` repeats.
- **similar**: The `is similar to` operator: spelled within one or two edits of the term, by its length.
- **similarity**: How near a form or embedding is to what was searched, as `pg_trgm` or cosine measures it.
- **spot**: Second word of find-spot, the place an inscription was found, recorded on the texts table.
- **stem**: An English word reduced by Postgres full-text search, so that _loved_ matches _love_.
- **strpo**: Part of `strpos`, the function with which the benchmark's queries tell whether a translation holds the search term.
- **subscriber**: TypeORM's listener for entity events; the cron database connection is given none.
- **tee**: The `tee` program, which `benchmark.sh` uses to print and keep its output at once.
- **translation**: Entity for one English sense of a lexeme, held in the translations table with its full-text search column.
- **tsquery**: A Postgres full-text query, which a translation's `tsvector` is matched against.
- **unnest**: The function that turns the found ids and scores, passed as text, back into rows in the second step.
- **updatable**: Name of the PostgresqlUpdatableEntity base class, for rows that change but are never soft-deleted.
- **verb**: Part-of-speech value and inflection kind for verbs, covered by VerbInflection and the verb conjugation enum.
- **volatile**: Postgres volatility of a function that may answer differently on each call, as `benchmark.unit_vector` does.
- **warm**: A run after the session's first, when DuckDB and the file caches are ready.
- **wiktionary**: The online dictionary whose scraped pages the `WiktionaryPage` entity in `wiktionary-page.entities.ts` keeps, so the dictionary can be rebuilt without scraping again.

<!-- coinagerie:end -->
