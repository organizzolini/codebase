set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table words (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    etymology text,
    etymology_number smallint not null default '0',
    hyphenation text array,
    "language" text not null default 'en',
    lemma text not null,
    part_of_speech text not null,
    constraint words_natural_key unique ("language", lemma, part_of_speech, etymology_number),
    constraint "PK_feaf97accb69a7f355fa6f58a3d" primary key (id)
);
comment on column words.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column words.created_at is 'Timestamp when the record was created';
comment on column words.created_by is 'Identifier of the user or process that created the record';
comment on column words.updated_at is 'Timestamp when the record was last updated';
comment on column words.updated_by is 'Identifier of the user or process that last updated the record';
comment on column words.etymology is 'The etymology section of the entry, null when the source has none';
comment on column words.etymology_number is 'Which numbered etymology the entry sits under, 0 when unnumbered';
comment on column words.hyphenation is 'The syllable breaks of the lemma, null when the source has none';
comment on column words."language" is 'The language code of the entry, such as en';
comment on column words.lemma is 'The headword as the dictionary spells it';
comment on column words.part_of_speech is 'The part of speech of the entry, such as noun or suffix';

comment on table words is 'An attested dictionary entry: a lemma in a language with one part of speech and etymology';

create table senses (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    examples text array not null default '{}',
    gloss text not null,
    "position" smallint not null,
    word_id uuid not null,
    constraint senses_word_position unique (word_id, "position"),
    constraint "PK_5866f38cb1bbcf913d3b6884680" primary key (id)
);
comment on column senses.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column senses.created_at is 'Timestamp when the record was created';
comment on column senses.created_by is 'Identifier of the user or process that created the record';
comment on column senses.updated_at is 'Timestamp when the record was last updated';
comment on column senses.updated_by is 'Identifier of the user or process that last updated the record';
comment on column senses.examples is 'Example sentences of the sense, empty when the source has none';
comment on column senses.gloss is 'The definition text of the sense';
comment on column senses."position" is 'Zero-based place of the sense among its word''s senses';
comment on column senses.word_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table senses is 'One definition of an attested word, with its examples';

create type sempientor.pronunciation_source as enum ('lexicon', 'pronunciation-dictionary');

create table pronunciations (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    accent text not null default '',
    ipa text not null,
    "source" sempientor.pronunciation_source not null,
    word_id uuid not null,
    constraint pronunciations_word_source_accent_ipa unique (word_id, "source", accent, ipa),
    constraint "PK_fb90cb28dd8dcce6ee8d677d067" primary key (id)
);
comment on column pronunciations.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column pronunciations.created_at is 'Timestamp when the record was created';
comment on column pronunciations.created_by is 'Identifier of the user or process that created the record';
comment on column pronunciations.updated_at is 'Timestamp when the record was last updated';
comment on column pronunciations.updated_by is 'Identifier of the user or process that last updated the record';
comment on column pronunciations.accent is 'The accent the transcription is for, empty when the source names none';
comment on column pronunciations.ipa is 'The IPA transcription, as the source writes it';
comment on column pronunciations."source" is 'Whether it came from the lexicon or a pronunciation-dictionary backfill';
comment on column pronunciations.word_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table pronunciations is 'One IPA transcription of a word, from the source or a backfill';

alter table senses add constraint "FK_4a317df2b0e9059a2950978b6a5" foreign key (word_id) references words (
    id
) on delete cascade on update no action;

alter table pronunciations add constraint "FK_f3397729ca138bc9c93293e866c" foreign key (
    word_id
) references words (id) on delete cascade on update no action;
