set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table authors rename constraint "UQ_f068a15d416578e89d41189ca25" to "authors_natural_key";

alter table texts rename constraint "UQ_1e4747c023445108890a5cadaeb" to "texts_natural_key";

alter table words rename constraint "UQ_e02087015bb44b8ee83a801ca45" to "words_natural_key";

alter table lexemes rename constraint "UQ_7e69b70876dfb25936d3eb7f0fa" to "lexemes_natural_key";

alter index "IDX_a3450e22c3c4ab78e8f3f817c8" rename to word_forms_natural_key;

alter index "IDX_3bfcf800c79bf43fa516db099d" rename to word_lexemes_natural_key;

drop index "IDX_b2c6fef6d09c7cd7b3c92a5664";

create unique index lines_natural_key on "lines" (text_id, "index") nulls not distinct;

drop index "IDX_3e996c69e86e8b258ca8703166";

create unique index tokens_natural_key on tokens (line_id, "index") nulls not distinct;

alter table pronunciations drop constraint "UQ_a90eaf47f480c0d14365fdd34b1";

create unique index pronunciations_natural_key on pronunciations (lexeme_id, variant) nulls not distinct;

create unique index principal_parts_natural_key on principal_parts (lexeme_id, "name") nulls not distinct;

create unique index translations_natural_key on translations (id);

create unique index forms_natural_key on forms (id);
