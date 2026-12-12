set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table ingestion_checkpoints (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    committed_lines bigint not null default '0',
    "source" text not null,
    constraint ingestion_checkpoints_source unique ("source"),
    constraint "PK_f1015befbf39c6bc32936e62c6d" primary key (id)
);
comment on column ingestion_checkpoints.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column ingestion_checkpoints.created_at is 'Timestamp when the record was created';
comment on column ingestion_checkpoints.created_by is 'Identifier of the user or process that created the record';
comment on column ingestion_checkpoints.updated_at is 'Timestamp when the record was last updated';
comment on column ingestion_checkpoints.updated_by is 'Identifier of the user or process that last updated the record';
comment on column ingestion_checkpoints.committed_lines is 'How many lines of the stream the committed batches covered';
comment on column ingestion_checkpoints."source" is 'The identity of the lexicon stream the checkpoint belongs to';

comment on table ingestion_checkpoints is 'How many lines of one lexicon stream the committed batches covered';
