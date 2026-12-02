set lock_timeout = '10s';

set statement_timeout = '5min';

create table subject_categories (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" character varying(64) not null,
    slug character varying(64) not null,
    constraint "UQ_c270cd6ec06c28a9eaa5b3cdc92" unique ("name"),
    constraint "UQ_326b510d0233b6432b4ad65a2d8" unique (slug),
    constraint "PK_011f23d1efc23600e57d0779636" primary key (id)
);
comment on column subject_categories.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column subject_categories.created_at is 'Timestamp when the record was created';
comment on column subject_categories.created_by is 'Identifier of the user or process that created the record';
comment on column subject_categories.updated_at is 'Timestamp when the record was last updated';
comment on column subject_categories.updated_by is 'Identifier of the user or process that last updated the record';
comment on column subject_categories."name" is 'The category''s display name (e.g. ''Tarot Card'')';
comment on column subject_categories.slug is 'The category''s identifier, lower kebab case (e.g. ''tarot-card'')';

comment on table subject_categories is 'A category of subjects';

create table subjects (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    emoji character varying(32),
    link text,
    meaning text,
    symbol character varying(32),
    "name" character varying(128) not null,
    "order" bigint not null,
    slug character varying(128) not null,
    category_id uuid not null,
    constraint "PK_1a023685ac2b051b4e557b0b280" primary key (id)
);
comment on column subjects.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column subjects.created_at is 'Timestamp when the record was created';
comment on column subjects.created_by is 'Identifier of the user or process that created the record';
comment on column subjects.updated_at is 'Timestamp when the record was last updated';
comment on column subjects.updated_by is 'Identifier of the user or process that last updated the record';
comment on column subjects.emoji is 'The emoji, with any variation selector kept';
comment on column subjects.link is 'The full URL of a page that explains the row';
comment on column subjects.meaning is 'What the row means or stands for, in a phrase';
comment on column subjects.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column subjects."name" is 'The subject''s display name (e.g. ''The Fool'')';
comment on column subjects."order" is 'The subject''s place within its category';
comment on column subjects.slug is 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')';
comment on column subjects.category_id is 'Primary key, a uuidv7 the database assigns on insert';

create unique index "IDX_aa067da0ab3105ff88107559ba" on subjects (category_id, "order");

create unique index "IDX_4d2d9d6792bc8fe0bf8d9f84aa" on subjects (category_id, slug);

comment on table subjects is 'A subject an affirmation can be about';

alter table subjects add constraint "FK_e99f9a3bce8b07c96010346fee4" foreign key (
    category_id
) references subject_categories (id) on delete restrict on update no action;
