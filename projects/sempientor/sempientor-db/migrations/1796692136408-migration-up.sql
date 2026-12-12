set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.morpheme_kind as enum ('circumfix', 'infix', 'interfix', 'prefix', 'root', 'suffix');

create table morphemes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    form text not null,
    kind sempientor.morpheme_kind not null,
    "language" text not null default 'en',
    constraint morphemes_natural_key unique ("language", form, kind),
    constraint "PK_f88152d2739572541cbf2833ddb" primary key (id)
);
comment on column morphemes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morphemes.created_at is 'Timestamp when the record was created';
comment on column morphemes.created_by is 'Identifier of the user or process that created the record';
comment on column morphemes.updated_at is 'Timestamp when the record was last updated';
comment on column morphemes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morphemes.form is 'The spelling of the morpheme, without hyphens';
comment on column morphemes.kind is 'The kind of position the morpheme occupies in a word';
comment on column morphemes."language" is 'The language code of the morpheme, such as en';

comment on table morphemes is 'A morpheme: a form in a language, of one kind of position';

create type sempientor.morphemization_status as enum ('decomposed', 'unmorphemized');

create table morphemizations (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    alternative smallint not null default '0',
    status sempientor.morphemization_status not null,
    word_id uuid not null,
    constraint morphemizations_word_alternative unique (word_id, alternative),
    constraint "PK_b17a3d32e7c62be0c662374f54f" primary key (id)
);
comment on column morphemizations.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morphemizations.created_at is 'Timestamp when the record was created';
comment on column morphemizations.created_by is 'Identifier of the user or process that created the record';
comment on column morphemizations.updated_at is 'Timestamp when the record was last updated';
comment on column morphemizations.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morphemizations.alternative is 'Zero-based place of the reading among the word''s alternatives';
comment on column morphemizations.status is 'Whether the source decomposed the word or left it unmorphemized';
comment on column morphemizations.word_id is 'The word this morphemization decomposes';

comment on table morphemizations is 'One decomposition of a word into morphemes, or a record it has none';

create table morphemization_parts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    morpheme_id uuid not null,
    morphemization_id uuid not null,
    "position" smallint not null,
    constraint morphemization_parts_morphemization_position unique (morphemization_id, "position"),
    constraint "PK_de877c030072e9001b08620ad5e" primary key (id)
);
comment on column morphemization_parts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column morphemization_parts.created_at is 'Timestamp when the record was created';
comment on column morphemization_parts.created_by is 'Identifier of the user or process that created the record';
comment on column morphemization_parts.updated_at is 'Timestamp when the record was last updated';
comment on column morphemization_parts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column morphemization_parts.morpheme_id is 'The morpheme occupying this place';
comment on column morphemization_parts.morphemization_id is 'The morphemization this morpheme belongs to';
comment on column morphemization_parts."position" is 'Zero-based place of the morpheme in word order';

comment on table morphemization_parts is 'One morpheme of a morphemization, at its place in word order';

alter table morphemizations add constraint "FK_6e521bc9f1bd6c3fb1ad83830a6" foreign key (
    word_id
) references words (id) on delete cascade on update no action;

alter table morphemization_parts add constraint "FK_42d77a943cc0cd7daa6c0a86979" foreign key (
    morpheme_id
) references morphemes (id) on delete restrict on update no action;

alter table morphemization_parts add constraint "FK_d0bdc05b9bdf856eca9f558c120" foreign key (
    morphemization_id
) references morphemizations (id) on delete cascade on update no action;
