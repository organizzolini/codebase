-- The throwaway database's tables. `benchmark` holds heap rows copied from the
-- source Lexico database, with its column names. `lexico_analytical` holds the
-- DuckLake copies that the queries read (ingest.sql).

drop schema if exists lexico_analytical cascade;
drop schema if exists benchmark cascade;
create schema benchmark;
create schema lexico_analytical;

-- As migration 1798300000000 sets it, so every copy is written as a real one is.
call ducklake.set_option('parquet_row_group_size', 8192);

create table benchmark.lexemes (
    id uuid,
    lemma text,
    disambiguator bigint,
    part_of_speech text,
    first_letter text,
    frequency bigint
);

create table benchmark.inflections (
    id uuid,
    lexeme_id uuid,
    "type" text,
    declension text,
    conjugation text,
    gender text,
    degree text,
    adverb_type text,
    "case" text
);

create table benchmark.words (
    id uuid,
    "data" text
);

create table benchmark.word_lexemes (
    id uuid,
    word_id uuid,
    lexeme_id uuid
);

create table benchmark.translations (
    id uuid,
    lexeme_id uuid,
    "data" text,
    stems text
);
