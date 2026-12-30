set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table lexemes add alphabetical text generated always as (
    ltrim(
        replace(replace(translate(lower(lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-'
    )
) virtual;

insert into typeorm_metadata ("database", "schema", "table", "type", "name", "value") values
    (
        current_database(),
        current_schema(),
        'lexemes',
        'GENERATED_COLUMN',
        'alphabetical',
        'ltrim(replace(replace(translate(lower(lemma), ''āēīōūȳăĕĭŏŭäëïöüÿ'', ''aeiouyaeiouaeiouy''),'
        || ' ''æ'', ''ae''), ''œ'', ''oe''), ''-'')'
    );

comment on column lexemes.alphabetical is 'Lemma as lists sort it: lower case, without macrons or a leading hyphen';

alter table lexico_analytical.lexemes add column alphabetical text;

update lexico_analytical.lexemes set
    alphabetical
    = ltrim(
        replace(replace(translate(lower(lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-'
    );

create index translations_data_trigram_index on translations using gin (
    (regexp_replace(pg_catalog.normalize(lower("data"), 'NFD'), '[̀-ͯ]', '', 'g')) gin_trgm_ops
);
