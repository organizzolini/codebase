set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index forms_natural_key;

drop index translations_natural_key;

drop index principal_parts_natural_key;

create unique index pronunciations_rebuilt on pronunciations (lexeme_id, variant);

drop index pronunciations_natural_key;

alter table pronunciations add constraint "UQ_a90eaf47f480c0d14365fdd34b1" unique using index pronunciations_rebuilt;

create unique index "IDX_3e996c69e86e8b258ca8703166" on tokens (line_id, "index");

drop index tokens_natural_key;

create unique index "IDX_b2c6fef6d09c7cd7b3c92a5664" on "lines" (text_id, "index");

drop index lines_natural_key;

alter index word_lexemes_natural_key rename to "IDX_3bfcf800c79bf43fa516db099d";

alter index word_forms_natural_key rename to "IDX_a3450e22c3c4ab78e8f3f817c8";

alter table lexemes rename constraint "lexemes_natural_key" to "UQ_7e69b70876dfb25936d3eb7f0fa";

alter table words rename constraint "words_natural_key" to "UQ_e02087015bb44b8ee83a801ca45";

alter table texts rename constraint "texts_natural_key" to "UQ_1e4747c023445108890a5cadaeb";

alter table authors rename constraint "authors_natural_key" to "UQ_f068a15d416578e89d41189ca25";
