set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table morpheme_forms (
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
    constraint morpheme_forms_natural_key unique ("language", kind, form),
    constraint "PK_5f84485989563042e3ca15b5134" primary key (id)
);
comment on column morpheme_forms.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morpheme_forms.created_at is 'Timestamp when the record was created';
comment on column morpheme_forms.created_by is 'Identifier of the user or process that created the record';
comment on column morpheme_forms.updated_at is 'Timestamp when the record was last updated';
comment on column morpheme_forms.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morpheme_forms.form is 'The spelling of the morpheme, without hyphens';
comment on column morpheme_forms.in_wiktionary is 'Whether Wiktionary has an entry or etymology part naming it';
comment on column morpheme_forms.kind is 'The kind of position the morpheme occupies in a word';
comment on column morpheme_forms."language" is 'The language code of the morpheme, such as en';
comment on column morpheme_forms.word_count is 'How many distinct words split on the morpheme';
comment on column morpheme_forms.word_id is 'The word spelled as the morpheme, null if it is not a word';
create index morpheme_forms_word_id on morpheme_forms (word_id);
comment on table morpheme_forms is 'A morpheme: a form in a language, of one kind of position';
create table morpheme_speech_parts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    morpheme_id uuid not null,
    part_of_speech text not null,
    word_count bigint not null default '0',
    constraint morpheme_speech_parts_morpheme_part unique (morpheme_id, part_of_speech),
    constraint "PK_eadc782ad361f08421c84d8e8fe" primary key (id)
);
comment on column morpheme_speech_parts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morpheme_speech_parts.created_at is 'Timestamp when the record was created';
comment on column morpheme_speech_parts.created_by is 'Identifier of the user or process that created the record';
comment on column morpheme_speech_parts.updated_at is 'Timestamp when the record was last updated';
comment on column morpheme_speech_parts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morpheme_speech_parts.morpheme_id is 'The morpheme the words split on';
comment on column morpheme_speech_parts.part_of_speech is 'The part of speech of the words counted';
comment on column morpheme_speech_parts.word_count is 'How many distinct words of the part of speech split on it';

comment on table morpheme_speech_parts is 'How many words split on a morpheme, per part of speech';
create table word_morphemes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    in_wiktionary boolean not null default false,
    morpheme_id uuid not null,
    "position" smallint not null,
    split smallint not null,
    word_id uuid not null,
    constraint word_morphemes_word_split_position unique (word_id, split, "position"),
    constraint "PK_e7944ec17f27760d483c521603f" primary key (id)
);
comment on column word_morphemes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column word_morphemes.created_at is 'Timestamp when the record was created';
comment on column word_morphemes.created_by is 'Identifier of the user or process that created the record';
comment on column word_morphemes.updated_at is 'Timestamp when the record was last updated';
comment on column word_morphemes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column word_morphemes.in_wiktionary is 'Whether Wiktionary''s etymology lists this split';
comment on column word_morphemes.morpheme_id is 'The morpheme at this place in the split';
comment on column word_morphemes."position" is 'Zero-based place of the morpheme in word order';
comment on column word_morphemes.split is 'Zero-based ordinal of the split among the word''s splits';
comment on column word_morphemes.word_id is 'The word that is split';
create index word_morphemes_morpheme_id on word_morphemes (morpheme_id);
comment on table word_morphemes is 'One morpheme of one split of a word, in word order';

create table coinage_readings (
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
    constraint coinage_readings_survey_form_parts_key unique (survey_id, form, parts_key),
    constraint coinage_readings_judge_rating_unit_interval check (judge_rating between 0 and 1),
    constraint coinage_readings_familiarity_unit_interval check (familiarity between 0 and 1),
    constraint coinage_readings_typicality_unit_interval check (typicality between 0 and 1),
    constraint coinage_readings_productivity_unit_interval check (productivity between 0 and 1),
    constraint coinage_readings_score_unit_interval check (score between 0 and 1),
    constraint "PK_c48e21dadb0b952484ace30ad3a" primary key (id)
);
comment on column coinage_readings.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column coinage_readings.created_at is 'Timestamp when the record was created';
comment on column coinage_readings.created_by is 'Identifier of the user or process that created the record';
comment on column coinage_readings.updated_at is 'Timestamp when the record was last updated';
comment on column coinage_readings.updated_by is 'Identifier of the user or process that last updated the record';
comment on column coinage_readings.breaks_spelling is 'Whether the form breaks English spelling';
comment on column coinage_readings.definition is 'The composed definition, null until it is written';
comment on column coinage_readings.familiarity is 'How familiar the base word is, from zero to one';
comment on column coinage_readings.form is 'The composed spelling of the coinage';
comment on column coinage_readings.gloss_embedding is 'The composed gloss''s embedding, null until embedded';
comment on column coinage_readings.gloss_embedding_model is 'The model that embedded the gloss, null if none';
comment on column coinage_readings.judge_rating is 'The judge''s rating of how clearly it reads, 0.5 when unjudged';
comment on column coinage_readings.meaning_verdict is 'The judge''s short label of the meaning, null until judged';
comment on column coinage_readings.nearest_word_id is 'The word whose meaning sits closest, null until compared';
comment on column coinage_readings.nearest_word_similarity is 'Cosine similarity to the nearest word, or null';
comment on column coinage_readings.new_sense is 'Whether the form is a word, but no sense is near the meaning';
comment on column coinage_readings.part_of_speech_matches is 'Whether the base word''s part of speech is selected';
comment on column coinage_readings.parts_key is 'The ordered morpheme_id:sense_id list joined by a pipe';
comment on column coinage_readings.productivity is 'How often the affix makes a word of the base''s part of speech';
comment on column coinage_readings.review_decision is 'What a person decided about the reading, null while pending';
comment on column coinage_readings.score is 'The weighted sum of the components, from zero to one';
comment on column coinage_readings.survey_id is 'The survey that composed the reading';
comment on column coinage_readings.typicality is 'The chosen sense''s share of its morpheme''s members';
comment on column coinage_readings.word_id is 'The word already spelled this way, null if none is';
create index coinage_readings_nearest_word_id on coinage_readings (nearest_word_id);
create index coinage_readings_word_id on coinage_readings (word_id);
create index coinage_readings_survey_score on coinage_readings (survey_id, score);

comment on table coinage_readings is 'One reading of a composed form, with its parts, score and flags';
create table coinage_reading_parts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    coinage_id uuid not null,
    morpheme_id uuid not null,
    "position" smallint not null,
    sense_id uuid,
    constraint coinage_reading_parts_coinage_position unique (coinage_id, "position"),
    constraint "PK_6aa5e972eea3d863f7594af1acd" primary key (id)
);
comment on column coinage_reading_parts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column coinage_reading_parts.created_at is 'Timestamp when the record was created';
comment on column coinage_reading_parts.created_by is 'Identifier of the user or process that created the record';
comment on column coinage_reading_parts.updated_at is 'Timestamp when the record was last updated';
comment on column coinage_reading_parts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column coinage_reading_parts.coinage_id is 'The reading this part composes';
comment on column coinage_reading_parts.morpheme_id is 'The morpheme occupying this place';
comment on column coinage_reading_parts."position" is 'Zero-based place of the part in word order';
comment on column coinage_reading_parts.sense_id is 'The morpheme sense applied, null for a root or a deleted sense';
create index coinage_reading_parts_morpheme_id on coinage_reading_parts (morpheme_id);
create index coinage_reading_parts_sense_id on coinage_reading_parts (sense_id);

comment on table coinage_reading_parts is 'One morpheme of a coinage reading and the sense applied';
create table phonotactic_gaps (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    form text not null,
    score double precision not null,
    survey_id uuid not null,
    word_id uuid,
    constraint phonotactic_gaps_survey_form unique (survey_id, form),
    constraint "PK_e3b87622e775bb29b1f2694b170" primary key (id)
);
comment on column phonotactic_gaps.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column phonotactic_gaps.created_at is 'Timestamp when the record was created';
comment on column phonotactic_gaps.created_by is 'Identifier of the user or process that created the record';
comment on column phonotactic_gaps.form is 'The sound sequence, in IPA';
comment on column phonotactic_gaps.score is 'How likely the sound sequence is under the learned biphones';
comment on column phonotactic_gaps.survey_id is 'The survey that found the gap';
comment on column phonotactic_gaps.word_id is 'A word that already has the sound, null if none does';
create index phonotactic_gaps_word_id on phonotactic_gaps (word_id);
comment on table phonotactic_gaps is 'A sound sequence a phonotactic survey found, spelled in IPA';

create table semantic_gaps (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    cell jsonb not null,
    occupied_neighbors smallint not null,
    rank smallint not null,
    survey_id uuid not null,
    constraint "PK_4fbb5add398f85f2b2d7a09b5e1" primary key (id)
);
comment on column semantic_gaps.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column semantic_gaps.created_at is 'Timestamp when the record was created';
comment on column semantic_gaps.created_by is 'Identifier of the user or process that created the record';
comment on column semantic_gaps.cell is 'The cell''s bounds on each axis, its nearest senses and its grid';
comment on column semantic_gaps.occupied_neighbors is 'How many cells next to this one a sense occupies';
comment on column semantic_gaps.rank is 'One-based place of the cell when it was recorded; a later run can tie';
comment on column semantic_gaps.survey_id is 'The survey that found the gap';
create index semantic_gaps_survey_id on semantic_gaps (survey_id);
comment on table semantic_gaps is 'An empty cell of a reduced semantic space a survey found';
alter table morpheme_senses add morpheme_id uuid;

comment on column morpheme_senses.morpheme_id is 'The morpheme this is a sense of, null until the affix is dropped';
alter table morpheme_senses add selected_parts_of_speech text array;
comment on column morpheme_senses.selected_parts_of_speech is 'The parts of speech most of its member words have';
alter table morpheme_sense_members add word_morpheme_id uuid;

comment on column morpheme_sense_members.word_morpheme_id is 'The word''s morpheme split, null until it is moved';
create index morpheme_senses_morpheme_id on morpheme_senses (morpheme_id);
create index morpheme_sense_members_word_morpheme_id on morpheme_sense_members (word_morpheme_id);
alter table morpheme_forms add constraint "FK_aa5155ec71a25ec3e921a44b929" foreign key (word_id) references words (
    id
) on delete set null on update no action;

alter table morpheme_speech_parts add constraint "FK_cdc41f50b1f067f6dbc948ae4c6" foreign key (
    morpheme_id
) references morpheme_forms (id) on delete cascade on update no action;
alter table word_morphemes add constraint "FK_64a5bbe10807733c7f45aad1bba" foreign key (
    morpheme_id
) references morpheme_forms (id) on delete cascade on update no action;
alter table word_morphemes add constraint "FK_05c5989cc41c22f0f44b94ca6cc" foreign key (word_id) references words (
    id
) on delete cascade on update no action;
alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references morpheme_forms (id) on delete cascade on update no action;

alter table morpheme_sense_members add constraint "FK_5aba79b69d02a2ba6d7610a4e3b" foreign key (
    word_morpheme_id
) references word_morphemes (id) on delete cascade on update no action;
alter table coinage_readings add constraint "FK_bcfce003f6dc5714520072bae60" foreign key (
    nearest_word_id
) references words (id) on delete set null on update no action;
alter table coinage_readings add constraint "FK_5fba925c4a8a11139033f9f9a2e" foreign key (
    survey_id
) references surveys (id) on delete cascade on update no action;
alter table coinage_readings add constraint "FK_edfa76b90ea5a4fc6fe1df894c8" foreign key (word_id) references words (
    id
) on delete set null on update no action;

alter table coinage_reading_parts add constraint "FK_8649f4c7b2dbc4b1bf24cafb930" foreign key (
    coinage_id
) references coinage_readings (id) on delete cascade on update no action;
alter table coinage_reading_parts add constraint "FK_4d001f1c59e76b86821ee295b24" foreign key (
    morpheme_id
) references morpheme_forms (id) on delete restrict on update no action;
alter table coinage_reading_parts add constraint "FK_50350f2e8c131e53a28d906899d" foreign key (
    sense_id
) references morpheme_senses (id) on delete set null on update no action;
alter table phonotactic_gaps add constraint "FK_93e9072d619f72490684bf86e0a" foreign key (
    survey_id
) references surveys (id) on delete cascade on update no action;

alter table phonotactic_gaps add constraint "FK_2136ad642f42488f612655d323c" foreign key (word_id) references words (
    id
) on delete set null on update no action;
alter table semantic_gaps add constraint "FK_001b548e68361f9841a011c1027" foreign key (survey_id) references surveys (
    id
) on delete cascade on update no action;
