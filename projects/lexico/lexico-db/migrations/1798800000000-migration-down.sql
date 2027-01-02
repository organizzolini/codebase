set local lock_timeout = '10s';

set local statement_timeout = '5min';

create unique index forms_rebuilt on lexico.forms (id);

alter table lexico.forms drop constraint "forms_natural_key";

alter index lexico.forms_rebuilt rename to forms_natural_key;

create unique index word_lexemes_rebuilt on lexico.word_lexemes (word_id, lexeme_id);

alter table lexico.word_lexemes drop constraint "word_lexemes_natural_key";

alter index lexico.word_lexemes_rebuilt rename to word_lexemes_natural_key;

create unique index word_forms_rebuilt on lexico.word_forms (word_id, form_id);

alter table lexico.word_forms drop constraint "word_forms_natural_key";

alter index lexico.word_forms_rebuilt rename to word_forms_natural_key;

create unique index translations_rebuilt on lexico.translations (lexeme_id, "data") nulls not distinct;

alter table lexico.translations drop constraint "translations_natural_key";

alter index lexico.translations_rebuilt rename to translations_natural_key;

create unique index principal_parts_rebuilt on lexico.principal_parts (lexeme_id, "name") nulls not distinct;

alter table lexico.principal_parts drop constraint "principal_parts_natural_key";

alter index lexico.principal_parts_rebuilt rename to principal_parts_natural_key;

create unique index pronunciations_rebuilt on lexico.pronunciations (lexeme_id, variant) nulls not distinct;

alter table lexico.pronunciations drop constraint "pronunciations_natural_key";

alter index lexico.pronunciations_rebuilt rename to pronunciations_natural_key;

create unique index tokens_rebuilt on lexico.tokens (line_id, "index") nulls not distinct;

alter table lexico.tokens drop constraint "tokens_natural_key";

alter index lexico.tokens_rebuilt rename to tokens_natural_key;

create unique index lines_rebuilt on lexico."lines" (text_id, "index") nulls not distinct;

alter table lexico."lines" drop constraint "lines_natural_key";

alter index lexico.lines_rebuilt rename to lines_natural_key;

create unique index inflections_rebuilt on lexico.inflections (lexeme_id);

alter table lexico.inflections add constraint "REL_ebe1d473505c1ffc72c57d5773" unique using index inflections_rebuilt;

alter table lexico.inflections drop constraint "inflections_natural_key";
