set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table lexemes add first_letter text generated always as (
    substring(translate(lower(pg_catalog.normalize(lemma, 'NFD')), 'æœ', 'ao') from '[a-z]')
) virtual;

insert into typeorm_metadata ("database", "schema", "table", "type", "name", "value") values
    (
        current_database(),
        current_schema(),
        'lexemes',
        'GENERATED_COLUMN',
        'first_letter',
        'substring(translate(lower(pg_catalog.normalize(lemma, ''NFD'')), ''æœ'', ''ao'') from ''[a-z]'')'
    );

comment on column lexemes.first_letter is 'First letter of the lemma, without macrons or case';

alter table lexemes add frequency bigint not null default 0;

comment on column lexemes.frequency is 'Number of library tokens linked to the lemma''s words';

update lexemes as lexeme set frequency = counted.frequency
from (
    select
        link.lexeme_id,
        sum(spellings.occurrences) as frequency
    from (
        select
            token.word_id,
            count(*) as occurrences
        from tokens as token left join texts as source_text on token.text_id = source_text.id
        where token.deleted_at is NULL and source_text.deleted_at is NULL
        group by token.word_id
    ) as spellings
    inner join words as word on spellings.word_id = word.id and word.deleted_at is NULL
    inner join word_lexemes as link on word.id = link.word_id and link.deleted_at is NULL
    group by link.lexeme_id
) as counted
where counted.lexeme_id = lexeme.id;
