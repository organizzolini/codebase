set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table corpus_frequencies (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "language" text not null default 'en',
    occurrences bigint not null,
    word text not null,
    constraint corpus_frequencies_language_word unique ("language", word),
    constraint "PK_dfb92ba5faff653a966b2a9bf3c" primary key (id)
);
comment on column corpus_frequencies.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column corpus_frequencies.created_at is 'Timestamp when the record was created';
comment on column corpus_frequencies.created_by is 'Identifier of the user or process that created the record';
comment on column corpus_frequencies.updated_at is 'Timestamp when the record was last updated';
comment on column corpus_frequencies.updated_by is 'Identifier of the user or process that last updated the record';
comment on column corpus_frequencies."language" is 'The language code of the corpus, such as en';
comment on column corpus_frequencies.occurrences is 'How many times the corpus counts the word';
comment on column corpus_frequencies.word is 'The word as the corpus spells it';

comment on table corpus_frequencies is 'One word of a frequency corpus with its occurrence count';

create type sempientor.attestation_source as enum ('both', 'corpus', 'lexicon');

alter table candidates add attestation_source sempientor.attestation_source;

comment on column candidates.attestation_source is 'Where attestation found the form used, null unless it failed';

create index candidates_survey_attestation_pending on candidates (
    survey_id, id
) where attestation_verdict is NULL;
