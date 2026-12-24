set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop function lexico_analytical.list_cosine_similarity(real[], real[]);

drop view lexico_analytical.lexeme_embeddings_source;

drop table lexico_analytical.lexeme_embeddings;

delete from ducklake.ducklake_metadata
where "key" = 'parquet_row_group_size' and scope is NULL;

drop table query_embeddings;

drop table lexeme_embeddings;
