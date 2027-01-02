set local lock_timeout = '10s';

set local statement_timeout = '5min';

create unique index inflections_natural_key on lexico.inflections (lexeme_id) nulls not distinct;

alter table lexico.inflections add constraint inflections_natural_key unique using index inflections_natural_key;

alter table lexico."lines" add constraint lines_natural_key unique using index lines_natural_key;

alter table lexico.tokens add constraint tokens_natural_key unique using index tokens_natural_key;

alter table lexico.pronunciations
add constraint pronunciations_natural_key unique using index pronunciations_natural_key;

alter table lexico.principal_parts
add constraint principal_parts_natural_key unique using index principal_parts_natural_key;

alter table lexico.translations add constraint translations_natural_key unique using index translations_natural_key;

alter table lexico.word_forms add constraint word_forms_natural_key unique using index word_forms_natural_key;

alter table lexico.word_lexemes add constraint word_lexemes_natural_key unique using index word_lexemes_natural_key;

alter table lexico.forms add constraint forms_natural_key unique using index forms_natural_key;

alter table lexico.inflections drop constraint "REL_ebe1d473505c1ffc72c57d5773";
