set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index translations_data_trigram_index;

alter table lexico_analytical.lexemes drop column alphabetical;

delete from typeorm_metadata
where "type" = 'GENERATED_COLUMN' and "name" = 'alphabetical' and "schema" = current_schema() and "table" = 'lexemes';

alter table lexemes drop column alphabetical;
