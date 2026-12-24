-- Copies the staged rows into DuckLake. The scraped rows go in `copies` times, each
-- repeat with its own ids and links and unchanged text. Manual lexemes
-- (disambiguator 100), all present in any dictionary, go in once.

-- The source row's id for the first copy, and one derived from it for each repeat.
create function benchmark.copied_id(source_id uuid, copy_number integer) returns uuid
language plpgsql immutable as $function$
begin
    if copy_number = 0 then
        return source_id;
    end if;
    return md5(source_id::text || ':' || copy_number)::uuid;
end
$function$;

create table lexico_analytical.lexemes (
    id uuid,
    lemma text,
    disambiguator bigint,
    part_of_speech text,
    first_letter text,
    frequency bigint
) using ducklake;

create table lexico_analytical.inflections (
    id uuid,
    lexeme_id uuid,
    "type" text,
    declension text,
    conjugation text,
    gender text,
    degree text,
    adverb_type text,
    "case" text
) using ducklake;

create table lexico_analytical.words (
    id uuid,
    "data" text
) using ducklake;

create table lexico_analytical.word_lexemes (
    id uuid,
    word_id uuid,
    lexeme_id uuid
) using ducklake;

create table lexico_analytical.translations (
    id uuid,
    lexeme_id uuid,
    "data" text,
    stems text
) using ducklake;

-- A DuckDB query cannot call a Postgres function, so each copy is staged first.
create table benchmark.lexemes_copied as
select
    benchmark.copied_id(lexemes.id, series.copy_number) as id,
    lexemes.lemma,
    lexemes.disambiguator,
    lexemes.part_of_speech,
    lexemes.first_letter,
    lexemes.frequency
from benchmark.lexemes as lexemes
cross join generate_series(0, :copies - 1) as series (copy_number)
where series.copy_number = 0 or lexemes.disambiguator != 100;

create table benchmark.inflections_copied as
select
    benchmark.copied_id(inflections.id, series.copy_number) as id,
    benchmark.copied_id(inflections.lexeme_id, series.copy_number) as lexeme_id,
    inflections."type",
    inflections.declension,
    inflections.conjugation,
    inflections.gender,
    inflections.degree,
    inflections.adverb_type,
    inflections."case"
from benchmark.inflections as inflections
inner join benchmark.lexemes as lexemes on inflections.lexeme_id = lexemes.id
cross join generate_series(0, :copies - 1) as series (copy_number)
where series.copy_number = 0 or lexemes.disambiguator != 100;

create table benchmark.words_copied as
with scraped as (
    select distinct links.word_id
    from benchmark.word_lexemes as links
    inner join benchmark.lexemes as lexemes on links.lexeme_id = lexemes.id
    where lexemes.disambiguator != 100
)

select
    benchmark.copied_id(words.id, series.copy_number) as id,
    words."data"
from benchmark.words as words
left join scraped on words.id = scraped.word_id
cross join generate_series(0, :copies - 1) as series (copy_number)
where series.copy_number = 0 or scraped.word_id is not null;

create table benchmark.word_lexemes_copied as
select
    benchmark.copied_id(links.id, series.copy_number) as id,
    benchmark.copied_id(links.word_id, series.copy_number) as word_id,
    benchmark.copied_id(links.lexeme_id, series.copy_number) as lexeme_id
from benchmark.word_lexemes as links
inner join benchmark.lexemes as lexemes on links.lexeme_id = lexemes.id
cross join generate_series(0, :copies - 1) as series (copy_number)
where series.copy_number = 0 or lexemes.disambiguator != 100;

create table benchmark.translations_copied as
select
    benchmark.copied_id(translations.id, series.copy_number) as id,
    benchmark.copied_id(translations.lexeme_id, series.copy_number) as lexeme_id,
    translations."data",
    translations.stems
from benchmark.translations as translations
inner join benchmark.lexemes as lexemes on translations.lexeme_id = lexemes.id
cross join generate_series(0, :copies - 1) as series (copy_number)
where series.copy_number = 0 or lexemes.disambiguator != 100;

insert into lexico_analytical.lexemes (id, lemma, disambiguator, part_of_speech, first_letter, frequency)
select
    id,
    lemma,
    disambiguator,
    part_of_speech,
    first_letter,
    frequency
from benchmark.lexemes_copied;

insert into
    lexico_analytical.inflections (
        id, lexeme_id, "type", declension, conjugation, gender, degree, adverb_type, "case"
    )
select
    id,
    lexeme_id,
    "type",
    declension,
    conjugation,
    gender,
    degree,
    adverb_type,
    "case"
from benchmark.inflections_copied;

insert into lexico_analytical.words (id, "data")
select
    id,
    "data"
from benchmark.words_copied;

insert into lexico_analytical.word_lexemes (id, word_id, lexeme_id)
select
    id,
    word_id,
    lexeme_id
from benchmark.word_lexemes_copied;

insert into lexico_analytical.translations (id, lexeme_id, "data", stems)
select
    id,
    lexeme_id,
    "data",
    stems
from benchmark.translations_copied;
