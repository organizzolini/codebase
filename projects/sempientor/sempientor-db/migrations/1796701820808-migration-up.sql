set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table senses add embedding halfvec(4096);

comment on column senses.embedding is 'The sense''s embedding at full width, null until the sense is embedded';

alter table senses add embedding_dimensions smallint;

comment on column senses.embedding_dimensions is 'How many dimensions the embedding model returned, null if none';

alter table senses add embedding_model text;

comment on column senses.embedding_model is 'The model that embedded the sense, null until it is embedded';

alter table senses add embedding_version text;

comment on column senses.embedding_version is 'The implementation that embedded the sense, null if none';

create index senses_embedding_slice on senses using hnsw (
    (l2_normalize(subvector(embedding, 1, 1024))::halfvec(1024)) halfvec_cosine_ops
);
