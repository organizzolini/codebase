set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.syllable_slot as enum ('coda', 'nucleus', 'onset');

create table phonotactic_segments (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    occurrences bigint not null,
    probability double precision not null,
    segment text not null,
    slot sempientor.syllable_slot not null,
    slot_index smallint not null,
    constraint phonotactic_segments_slot_index_segment unique (slot, slot_index, segment),
    constraint "PK_6a0c9f021d310b7b15d88cc7d75" primary key (id)
);
comment on column phonotactic_segments.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column phonotactic_segments.created_at is 'Timestamp when the record was created';
comment on column phonotactic_segments.created_by is 'Identifier of the user or process that created the record';
comment on column phonotactic_segments.updated_at is 'Timestamp when the record was last updated';
comment on column phonotactic_segments.updated_by is 'Identifier of the user or process that last updated the record';
comment on column phonotactic_segments.occurrences is 'How many word transcriptions put the segment at the position';
comment on column phonotactic_segments.probability is 'The share of the position''s occurrences it accounts for';
comment on column phonotactic_segments.segment is 'The phoneme as the IPA transcription writes it';
comment on column phonotactic_segments.slot is 'The part of the syllable the position is in';
comment on column phonotactic_segments.slot_index is 'The position counted from the slot''s start, from zero';

comment on table phonotactic_segments is 'One segment at one syllable position with its learned probability';

create table phonotactic_biphones (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "following" text not null,
    occurrences bigint not null,
    "preceding" text not null,
    probability double precision not null,
    constraint phonotactic_biphones_preceding_following unique ("preceding", "following"),
    constraint "PK_9a04ef7174fbc8f77e28a4f071d" primary key (id)
);
comment on column phonotactic_biphones.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column phonotactic_biphones.created_at is 'Timestamp when the record was created';
comment on column phonotactic_biphones.created_by is 'Identifier of the user or process that created the record';
comment on column phonotactic_biphones.updated_at is 'Timestamp when the record was last updated';
comment on column phonotactic_biphones.updated_by is 'Identifier of the user or process that last updated the record';
comment on column phonotactic_biphones."following" is 'The segment that comes second, or the end marker';
comment on column phonotactic_biphones.occurrences is 'How many word transcriptions pair the two segments';
comment on column phonotactic_biphones."preceding" is 'The segment that comes first, or the start marker';
comment on column phonotactic_biphones.probability is 'The share of the preceding segment''s pairs it accounts for';

comment on table phonotactic_biphones is 'One adjacent segment pair in a syllable with its learned probability';
