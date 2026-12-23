-- For two steps: the heap tables that Postgres finds the matches in, indexed as
-- the Lexico database indexes them.

create extension if not exists pg_trgm;
create extension if not exists fuzzystrmatch;

create index on benchmark.lexemes_copied using gin (lower(lemma) gin_trgm_ops);
create index on benchmark.words_copied (id);
create index on benchmark.words_copied using gin (lower("data") gin_trgm_ops);
create index on benchmark.word_lexemes_copied (word_id);
create index on benchmark.lexemes_copied (id);
-- The Lexico database stores this column too.
alter table benchmark.translations_copied
add column full_text tsvector generated always as (to_tsvector('english', "data")) stored;
create index on benchmark.translations_copied using gin (full_text);

analyze benchmark.lexemes_copied;
analyze benchmark.words_copied;
analyze benchmark.word_lexemes_copied;
analyze benchmark.translations_copied;
