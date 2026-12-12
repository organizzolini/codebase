set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index sempientor.morpheme_senses_embedding_slice;

comment on column morpheme_senses.embedding_model is null;

alter table morpheme_senses drop column embedding_model;

comment on column morpheme_senses.embedding is null;

alter table morpheme_senses drop column embedding;
