set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table lexeme_embeddings (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    embedding real array not null,
    "model" text not null,
    text_hash text not null,
    lexeme_id uuid not null,
    constraint lexeme_embeddings_natural_key unique (lexeme_id),
    constraint lexeme_embeddings_embedding_dimensions check (
        cardinality(embedding) = 512 and array_position(embedding, NULL) is NULL
    ),
    constraint "PK_881ad3a3b52b98e35ea21692cc5" primary key (id)
);
comment on column lexeme_embeddings.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column lexeme_embeddings.created_at is 'Timestamp when the record was created';
comment on column lexeme_embeddings.created_by is 'Identifier of the user or process that created the record';
comment on column lexeme_embeddings.updated_at is 'Timestamp when the record was last updated';
comment on column lexeme_embeddings.updated_by is 'Identifier of the user or process that last updated the record';
comment on column lexeme_embeddings.embedding is 'Meaning vector of the lemma';
comment on column lexeme_embeddings."model" is 'Embedding model that made the vector';
comment on column lexeme_embeddings.text_hash is 'Hash of the text the vector was made from';
comment on column lexeme_embeddings.lexeme_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table lexeme_embeddings is 'The meaning vector of a dictionary entry';

create table query_embeddings (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    embedding real array not null,
    "model" text not null,
    words text not null,
    constraint query_embeddings_natural_key unique (words, "model"),
    constraint query_embeddings_embedding_dimensions check (
        cardinality(embedding) = 512 and array_position(embedding, NULL) is NULL
    ),
    constraint "PK_81951712081afd4b0c7c77ec1bd" primary key (id)
);
comment on column query_embeddings.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column query_embeddings.created_at is 'Timestamp when the record was created';
comment on column query_embeddings.created_by is 'Identifier of the user or process that created the record';
comment on column query_embeddings.updated_at is 'Timestamp when the record was last updated';
comment on column query_embeddings.updated_by is 'Identifier of the user or process that last updated the record';
comment on column query_embeddings.embedding is 'Meaning vector of the query';
comment on column query_embeddings."model" is 'Embedding model that made the vector';
comment on column query_embeddings.words is 'Normalized words of the query';

comment on table query_embeddings is 'The meaning vector of a searched query';

alter table lexeme_embeddings add constraint "FK_322d1b69e006b5df50b4d1d0928" foreign key (
    lexeme_id
) references lexemes (id) on delete cascade on update cascade;

create table lexico_analytical.lexeme_embeddings (lexeme_id uuid, "model" text, embedding real[]) using ducklake;

call ducklake.set_option('parquet_row_group_size', 8192);

create view lexico_analytical.lexeme_embeddings_source as
select
    embeddings.lexeme_id,
    embeddings."model",
    embeddings.embedding
from lexico.lexeme_embeddings as embeddings
inner join lexico.lexemes as lexemes on embeddings.lexeme_id = lexemes.id
where lexemes.deleted_at is NULL;

create function lexico_analytical.list_cosine_similarity(source real[], target real[]) returns real
language plpgsql as $function$
      BEGIN RAISE EXCEPTION 'list_cosine_similarity runs only in DuckDB'; END
      $function$;

create trigger mark_analytical_change
after insert or update or delete or truncate on lexico.lexeme_embeddings
for each statement execute function lexico_analytical.mark_analytical_change();

insert into lexico_analytical.ingest_changes default values;
