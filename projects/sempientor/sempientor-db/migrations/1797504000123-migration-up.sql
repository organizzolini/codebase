delete from morpheme_sense_members; delete from morpheme_senses;

set local lock_timeout
= '10s'; set local statement_timeout
= '5min';
alter table morpheme_senses drop constraint "morpheme_senses_affix";
alter table morpheme_sense_members drop constraint "morpheme_sense_members_sense";
alter table morpheme_sense_members drop constraint "morpheme_sense_members_affix_word";
drop index sempientor.morpheme_senses_id_affix;

drop index sempientor.morpheme_sense_members_affix_id;
drop index sempientor.morpheme_sense_members_word_morpheme_id;
alter table morpheme_senses drop constraint "morpheme_senses_affix_position";
alter table morpheme_sense_members drop constraint "morpheme_sense_members_word_affix";
alter table morpheme_senses drop column affix_id;
alter table morpheme_sense_members drop column affix_id;

alter table morpheme_sense_members drop column word_affix_id;
alter table morpheme_sense_members add constraint "FK_69749b1ae43fbc234c77bb625a6" foreign key (
    sense_id
) references morpheme_senses (id) on delete cascade on update no action;
drop table model_verdicts;
drop table occupancies;
drop table semantic_cells;
drop table candidate_parts;

drop table coinages;
drop table review_decisions;
drop table candidates;
drop table morphemization_parts;
drop table morphemizations;
drop table word_affixes;

drop table affixes;
drop table morphemes;
drop table ingestion_checkpoints;
drop type sempientor.affix_kind;
drop type sempientor.attestation_source;
drop type sempientor.model_assay;

drop type sempientor.morphemization_status;
create table morphemes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    form text not null,
    in_wiktionary boolean not null default false,
    kind sempientor.morpheme_kind not null,
    "language" text not null default 'en',
    word_count bigint not null default '0',
    word_id uuid,
    constraint morphemes_natural_key unique ("language", kind, form),
    constraint "PK_f88152d2739572541cbf2833ddb" primary key (id)
);
comment on column morphemes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morphemes.created_at is 'Timestamp when the record was created';
comment on column morphemes.created_by is 'Identifier of the user or process that created the record';
comment on column morphemes.updated_at is 'Timestamp when the record was last updated';
comment on column morphemes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morphemes.form is 'The spelling of the morpheme, without hyphens';
comment on column morphemes.in_wiktionary is 'Whether Wiktionary has an entry or etymology part naming it';
comment on column morphemes.kind is 'The kind of position the morpheme occupies in a word';
comment on column morphemes."language" is 'The language code of the morpheme, such as en';
comment on column morphemes.word_count is 'How many splits name the morpheme';
comment on column morphemes.word_id is 'The word spelled as the morpheme, null if it is not a word';
create index morphemes_word_id on morphemes (word_id);
comment on table morphemes is 'A morpheme: a form in a language, of one kind of position';
create table coinages (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    breaks_spelling boolean not null default false,
    definition text,
    familiarity double precision not null default '0',
    form text not null,
    gloss_embedding halfvec(4096),
    gloss_embedding_model text,
    judge_rating double precision not null default '0.5',
    meaning_verdict sempientor.assay_verdict,
    nearest_word_id uuid,
    nearest_word_similarity double precision,
    new_sense boolean not null default false,
    part_of_speech_matches boolean not null default false,
    parts_key text not null,
    productivity double precision not null default '0',
    review_decision sempientor.review_decision,
    score double precision not null default '0',
    survey_id uuid not null,
    typicality double precision not null default '0',
    word_id uuid,
    constraint coinages_survey_form_parts_key unique (survey_id, form, parts_key),
    constraint coinages_judge_rating_unit_interval check (judge_rating between 0 and 1),
    constraint coinages_familiarity_unit_interval check (familiarity between 0 and 1),
    constraint coinages_typicality_unit_interval check (typicality between 0 and 1),
    constraint coinages_productivity_unit_interval check (productivity between 0 and 1),
    constraint coinages_score_unit_interval check (score between 0 and 1),
    constraint "PK_2798ef68334c9408f494e7a4efe" primary key (id)
);
comment on column coinages.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column coinages.created_at is 'Timestamp when the record was created';
comment on column coinages.created_by is 'Identifier of the user or process that created the record';
comment on column coinages.updated_at is 'Timestamp when the record was last updated';
comment on column coinages.updated_by is 'Identifier of the user or process that last updated the record';
comment on column coinages.breaks_spelling is 'Whether the form breaks English spelling';
comment on column coinages.definition is 'The composed definition, null until it is written';
comment on column coinages.familiarity is 'How familiar the base word is, from zero to one';
comment on column coinages.form is 'The composed spelling of the coinage';
comment on column coinages.gloss_embedding is 'The composed gloss''s embedding, null until embedded';
comment on column coinages.gloss_embedding_model is 'The model that embedded the gloss, null if none';
comment on column coinages.judge_rating is 'The judge''s rating of how clearly it reads, 0.5 when unjudged';
comment on column coinages.meaning_verdict is 'The judge''s short label of the meaning, null until judged';
comment on column coinages.nearest_word_id is 'The word whose meaning sits closest, null until compared';
comment on column coinages.nearest_word_similarity is 'Cosine similarity to the nearest word, or null';
comment on column coinages.new_sense is 'Whether the form is a word, but no sense is near the meaning';
comment on column coinages.part_of_speech_matches is 'Whether the base word''s part of speech is selected';
comment on column coinages.parts_key is 'The ordered morpheme_id:sense_id list joined by a pipe';
comment on column coinages.productivity is 'How often the affix makes a word of the base''s part of speech';
comment on column coinages.review_decision is 'What a person decided about the reading, null while pending';
comment on column coinages.score is 'The weighted sum of the components, from zero to one';
comment on column coinages.survey_id is 'The survey that composed the reading';
comment on column coinages.typicality is 'The chosen sense''s share of its morpheme''s members';
comment on column coinages.word_id is 'The word already spelled this way, null if none is';
create index coinages_nearest_word_id on coinages (nearest_word_id);

create index coinages_word_id on coinages (word_id);
create index coinages_survey_score on coinages (survey_id, score);
comment on table coinages is 'One reading of a composed form, with its parts, score and flags';
create table coinage_parts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    coinage_id uuid not null,
    morpheme_id uuid not null,
    "position" smallint not null,
    sense_id uuid,
    constraint coinage_parts_coinage_position unique (coinage_id, "position"),
    constraint "PK_40b8c3acc198166c7ba8bb81305" primary key (id)
);
comment on column coinage_parts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column coinage_parts.created_at is 'Timestamp when the record was created';
comment on column coinage_parts.created_by is 'Identifier of the user or process that created the record';
comment on column coinage_parts.updated_at is 'Timestamp when the record was last updated';
comment on column coinage_parts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column coinage_parts.coinage_id is 'The reading this part composes';
comment on column coinage_parts.morpheme_id is 'The morpheme occupying this place';
comment on column coinage_parts."position" is 'Zero-based place of the part in word order';
comment on column coinage_parts.sense_id is 'The morpheme sense applied, null for a root or a deleted sense';
create index coinage_parts_morpheme_id on coinage_parts (morpheme_id);
create index coinage_parts_sense_id on coinage_parts (sense_id);

comment on table coinage_parts is 'One morpheme of a coinage and the sense applied';
insert into
    morphemes (
        id, created_at, created_by, updated_at, updated_by, form, in_wiktionary, kind, "language", word_count, word_id
    )
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    form,
    in_wiktionary,
    kind,
    "language",
    word_count,
    word_id
from morpheme_forms;
insert into
    coinages (
        id,
        created_at,
        created_by,
        updated_at,
        updated_by,
        breaks_spelling,
        definition,
        familiarity,
        form,
        gloss_embedding,
        gloss_embedding_model,
        judge_rating,
        meaning_verdict,
        nearest_word_id,
        nearest_word_similarity,
        new_sense,
        part_of_speech_matches,
        parts_key,
        productivity,
        review_decision,
        score,
        survey_id,
        typicality,
        word_id
    )
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    breaks_spelling,
    definition,
    familiarity,
    form,
    gloss_embedding,
    gloss_embedding_model,
    judge_rating,
    meaning_verdict,
    nearest_word_id,
    nearest_word_similarity,
    new_sense,
    part_of_speech_matches,
    parts_key,
    productivity,
    review_decision,
    score,
    survey_id,
    typicality,
    word_id
from coinage_readings;
insert into
    coinage_parts (id, created_at, created_by, updated_at, updated_by, coinage_id, morpheme_id, "position", sense_id)
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    coinage_id,
    morpheme_id,
    "position",
    sense_id
from coinage_reading_parts;
alter table morpheme_speech_parts drop constraint "FK_cdc41f50b1f067f6dbc948ae4c6";
alter table word_morphemes drop constraint "FK_64a5bbe10807733c7f45aad1bba";

alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";
alter table morphemes add constraint "FK_11a02f628de0a9c52fa068219fd" foreign key (word_id) references words (
    id
) on delete set null on update no action;
alter table morpheme_speech_parts add constraint "FK_cdc41f50b1f067f6dbc948ae4c6" foreign key (
    morpheme_id
) references morphemes (id) on delete cascade on update no action;
alter table word_morphemes add constraint "FK_64a5bbe10807733c7f45aad1bba" foreign key (
    morpheme_id
) references morphemes (id) on delete cascade on update no action;
alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references morphemes (id) on delete cascade on update no action;
alter table coinages add constraint "FK_a7fc5718f719bc8c5a1f9793b19" foreign key (nearest_word_id) references words (
    id
) on delete set null on update no action;

alter table coinages add constraint "FK_fc3359310e97559bfad34e6e813" foreign key (survey_id) references surveys (
    id
) on delete cascade on update no action;
alter table coinages add constraint "FK_db18415ba047533d3a8ff9f1ef5" foreign key (word_id) references words (
    id
) on delete set null on update no action;
alter table coinage_parts add constraint "FK_ebb1dcaf1994c99547f96fbba01" foreign key (
    coinage_id
) references coinages (id) on delete cascade on update no action;
alter table coinage_parts add constraint "FK_ef70aab53ed6b9874be7670e7f2" foreign key (
    morpheme_id
) references morphemes (id) on delete restrict on update no action;
alter table coinage_parts add constraint "FK_0ad7f35e345710bd88d2eab364a" foreign key (
    sense_id
) references morpheme_senses (id) on delete set null on update no action;
alter table morpheme_senses add constraint morpheme_senses_morpheme_id_required check (
    morpheme_id is not null
) not valid;

alter table morpheme_senses validate constraint "morpheme_senses_morpheme_id_required";
alter table morpheme_senses alter column morpheme_id set not null;
alter table morpheme_senses drop constraint "morpheme_senses_morpheme_id_required";
alter table morpheme_senses add constraint morpheme_senses_selected_parts_of_speech_required check (
    selected_parts_of_speech is not null
) not valid;
alter table morpheme_senses validate constraint "morpheme_senses_selected_parts_of_speech_required";
alter table morpheme_senses alter column selected_parts_of_speech set not null;

alter table morpheme_senses drop constraint "morpheme_senses_selected_parts_of_speech_required";
alter table morpheme_sense_members add constraint morpheme_sense_members_word_morpheme_id_required check (
    word_morpheme_id is not null
) not valid;
alter table morpheme_sense_members validate constraint "morpheme_sense_members_word_morpheme_id_required";
alter table morpheme_sense_members alter column word_morpheme_id set not null;
alter table morpheme_sense_members drop constraint "morpheme_sense_members_word_morpheme_id_required";
create unique index sense_pos_uq on morpheme_senses (morpheme_id, "position");

alter table morpheme_senses add constraint morpheme_senses_morpheme_position unique using index sense_pos_uq;
create unique index member_uq on morpheme_sense_members (word_morpheme_id);
alter table morpheme_sense_members add constraint morpheme_sense_members_word_morpheme unique using index member_uq;
comment on table morpheme_senses is 'One induced sense of a morpheme, with its induced definition';
comment on table morpheme_sense_members is 'The induced sense of a morpheme realized by one split word';
comment on column morpheme_senses.morpheme_id is 'The morpheme this is a sense of';

comment on column morpheme_senses."position" is 'Zero-based place of the sense among its morpheme''s senses';
comment on column morpheme_sense_members.sense_id is 'The induced sense the word morpheme realizes';
comment on column morpheme_sense_members.word_morpheme_id is 'The word''s morpheme split that realizes it';
drop table coinage_reading_parts;
drop table coinage_readings;
drop table morpheme_forms;
