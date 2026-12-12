set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_senses add embedding halfvec(4096);

comment on column morpheme_senses.embedding is 'The normalized mean of the member word senses, null until induced';

alter table morpheme_senses add embedding_model text;

comment on column morpheme_senses.embedding_model is 'The model that embedded the member word senses, null if none';

create index morpheme_senses_embedding_slice on morpheme_senses using hnsw (
    (l2_normalize(subvector(embedding, 1, 1024))::halfvec(1024)) halfvec_cosine_ops
);
