set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.survey_kind as enum ('morphological');

create table surveys (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    kind sempientor.survey_kind not null,
    "parameters" jsonb not null,
    constraint surveys_kind_parameters unique (kind, "parameters"),
    constraint "PK_1b5e3d4aaeb2321ffa98498c971" primary key (id)
);
comment on column surveys.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column surveys.created_at is 'Timestamp when the record was created';
comment on column surveys.created_by is 'Identifier of the user or process that created the record';
comment on column surveys.updated_at is 'Timestamp when the record was last updated';
comment on column surveys.updated_by is 'Identifier of the user or process that last updated the record';
comment on column surveys.kind is 'The kind of gap the survey looks for';
comment on column surveys."parameters" is 'The parameters the survey ran under';
comment on table surveys is 'One survey of a kind, with the parameters it ran under';

create table candidates (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    form text not null,
    survey_id uuid not null,
    constraint candidates_survey_form unique (survey_id, form),
    constraint "PK_140681296bf033ab1eb95288abb" primary key (id)
);
comment on column candidates.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column candidates.created_at is 'Timestamp when the record was created';
comment on column candidates.created_by is 'Identifier of the user or process that created the record';
comment on column candidates.updated_at is 'Timestamp when the record was last updated';
comment on column candidates.updated_by is 'Identifier of the user or process that last updated the record';
comment on column candidates.form is 'The generated spelling of the candidate';
comment on column candidates.survey_id is 'The survey that generated the candidate';
comment on table candidates is 'One form a survey generated, kept whether or not a word occupies it';

create table candidate_parts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    candidate_id uuid not null,
    morpheme_id uuid not null,
    "position" smallint not null,
    sense_id uuid,
    constraint candidate_parts_candidate_position unique (candidate_id, "position"),
    constraint "PK_771091e83e9be4338fd44f5d659" primary key (id)
);
comment on column candidate_parts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column candidate_parts.created_at is 'Timestamp when the record was created';
comment on column candidate_parts.created_by is 'Identifier of the user or process that created the record';
comment on column candidate_parts.updated_at is 'Timestamp when the record was last updated';
comment on column candidate_parts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column candidate_parts.candidate_id is 'The candidate this morpheme composes';
comment on column candidate_parts.morpheme_id is 'The morpheme occupying this place';
comment on column candidate_parts."position" is 'Zero-based place of the morpheme in word order';
comment on column candidate_parts.sense_id is 'The morpheme sense applied, null for a root or a deleted sense';
create index candidate_parts_morpheme_id on candidate_parts (morpheme_id);
create index candidate_parts_sense_id on candidate_parts (sense_id);
comment on table candidate_parts is 'One morpheme of a candidate and the sense applied, in word order';

create table occupancies (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    candidate_id uuid not null,
    word_id uuid not null,
    constraint occupancies_candidate_word unique (candidate_id, word_id),
    constraint "PK_0fe5d113cbd6e522b3c4e1a3b86" primary key (id)
);
comment on column occupancies.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column occupancies.created_at is 'Timestamp when the record was created';
comment on column occupancies.created_by is 'Identifier of the user or process that created the record';
comment on column occupancies.updated_at is 'Timestamp when the record was last updated';
comment on column occupancies.updated_by is 'Identifier of the user or process that last updated the record';
comment on column occupancies.candidate_id is 'The candidate the word occupies';
comment on column occupancies.word_id is 'The attested word occupying the candidate';
create index occupancies_word_id on occupancies (word_id);
comment on table occupancies is 'An attested word occupying a candidate''s form';

alter table candidates add constraint "FK_14f8c798fa2f7df948845adb6c9" foreign key (survey_id) references surveys (
    id
) on delete cascade on update no action;
alter table candidate_parts add constraint "FK_43a372d8c834ef5d05fd350a118" foreign key (
    candidate_id
) references candidates (id) on delete cascade on update no action;
alter table candidate_parts add constraint "FK_5e16a346b798e6cfae44023407f" foreign key (
    morpheme_id
) references morphemes (id) on delete restrict on update no action;
alter table candidate_parts add constraint "FK_a4a2188af96383a92b5ffb28ec7" foreign key (
    sense_id
) references morpheme_senses (id) on delete set null on update no action;
alter table occupancies add constraint "FK_d756dd69abd2b251cb78fd89f60" foreign key (
    candidate_id
) references candidates (id) on delete cascade on update no action;
alter table occupancies add constraint "FK_d978f9391197cfc3033d7a6b0cd" foreign key (word_id) references words (
    id
) on delete cascade on update no action;
