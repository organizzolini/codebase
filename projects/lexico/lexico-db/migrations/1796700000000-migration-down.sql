set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table lexemes drop column frequency;

delete from typeorm_metadata
where "type" = 'GENERATED_COLUMN' and "name" = 'first_letter' and "schema" = current_schema() and "table" = 'lexemes';

alter table lexemes drop column first_letter;
