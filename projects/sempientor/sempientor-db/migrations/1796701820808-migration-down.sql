set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index sempientor.senses_embedding_slice;

comment on column senses.embedding_version is null;

alter table senses drop column embedding_version;

comment on column senses.embedding_model is null;

alter table senses drop column embedding_model;

comment on column senses.embedding_dimensions is null;

alter table senses drop column embedding_dimensions;

comment on column senses.embedding is null;

alter table senses drop column embedding;
