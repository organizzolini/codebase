set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table morpheme_senses (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    definition text,
    induced_model text,
    induced_version text,
    morpheme_id uuid not null,
    "position" smallint not null,
    constraint morpheme_senses_morpheme_position unique (morpheme_id, "position"),
    constraint "PK_32100ca2c3e370134af8baea5bc" primary key (id)
);
comment on column morpheme_senses.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morpheme_senses.created_at is 'Timestamp when the record was created';
comment on column morpheme_senses.created_by is 'Identifier of the user or process that created the record';
comment on column morpheme_senses.updated_at is 'Timestamp when the record was last updated';
comment on column morpheme_senses.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morpheme_senses.definition is 'The induced definition of the sense, null until it is induced';
comment on column morpheme_senses.induced_model is 'The model that induced the definition, null until it is induced';
comment on column morpheme_senses.induced_version is 'The implementation that induced the definition, null if none';
comment on column morpheme_senses.morpheme_id is 'The morpheme this is a sense of';
comment on column morpheme_senses."position" is 'Zero-based place of the sense among its morpheme''s senses';

create unique index morpheme_senses_id_morpheme on morpheme_senses (id, morpheme_id);

comment on table morpheme_senses is 'One induced sense of a morpheme, with its induced definition';

create table morpheme_sense_members (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    morpheme_id uuid not null,
    morphemization_part_id uuid not null,
    sense_id uuid not null,
    constraint morpheme_sense_members_morphemization_part unique (morphemization_part_id),
    constraint "PK_7b34c719951455bc3243144f837" primary key (id)
);
comment on column morpheme_sense_members.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morpheme_sense_members.created_at is 'Timestamp when the record was created';
comment on column morpheme_sense_members.created_by is 'Identifier of the user or process that created the record';
comment on column morpheme_sense_members.updated_at is 'Timestamp when the record was last updated';
comment on column morpheme_sense_members.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morpheme_sense_members.morpheme_id is 'The morpheme both the part and the sense are of';
comment on column morpheme_sense_members.morphemization_part_id is 'The occurrence of the morpheme in a word';
comment on column morpheme_sense_members.sense_id is 'The induced sense the occurrence realizes';

create index morpheme_sense_members_morpheme_id on morpheme_sense_members (morpheme_id);

create index morpheme_sense_members_sense_id on morpheme_sense_members (sense_id);

comment on table morpheme_sense_members is 'The induced sense of a morpheme realized by one word''s occurrence';

create unique index morphemization_parts_id_morpheme on morphemization_parts (id, morpheme_id);

alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references morphemes (id) on delete cascade on update no action;

alter table morpheme_sense_members add constraint "FK_11559e269c2c96221501df6f94f" foreign key (
    morphemization_part_id, morpheme_id
) references morphemization_parts (id, morpheme_id) on delete cascade on update no action;

alter table morpheme_sense_members add constraint "FK_15f9f92589ea4f6d2a6b7d82376" foreign key (
    sense_id, morpheme_id
) references morpheme_senses (id, morpheme_id) on delete cascade on update no action;
