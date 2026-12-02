set lock_timeout = '10s';

set statement_timeout = '5min';

create table colors (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_9e78bc8135deddb6e3cdceebc1" unique (subject_id),
    constraint "PK_3a62edc12d29307872ab1777ced" primary key (id)
);
comment on column colors.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column colors.created_at is 'Timestamp when the record was created';
comment on column colors.created_by is 'Identifier of the user or process that created the record';
comment on column colors.updated_at is 'Timestamp when the record was last updated';
comment on column colors.updated_by is 'Identifier of the user or process that last updated the record';
comment on column colors.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table colors is 'The typed row of a color subject';

create table directions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    emoji character varying(32),
    link text,
    meaning text,
    symbol character varying(32),
    "name" character varying(64) not null,
    constraint "UQ_a6080721aab2adea433a8b8fde4" unique ("name"),
    constraint "PK_f619ca47644a835bd091e8b9814" primary key (id)
);
comment on column directions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column directions.created_at is 'Timestamp when the record was created';
comment on column directions.created_by is 'Identifier of the user or process that created the record';
comment on column directions.updated_at is 'Timestamp when the record was last updated';
comment on column directions.updated_by is 'Identifier of the user or process that last updated the record';
comment on column directions.emoji is 'The emoji, with any variation selector kept';
comment on column directions.link is 'The full URL of a page that explains the row';
comment on column directions.meaning is 'What the row means or stands for, in a phrase';
comment on column directions.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column directions."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table directions is 'A compass direction';

create table element_compositions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    element_id uuid not null,
    first_element_id uuid not null,
    operator_id uuid not null,
    second_element_id uuid not null,
    constraint "REL_040be74c13a1814bf2955427d5" unique (element_id),
    constraint "PK_f9df276f5311f519585a1777eb8" primary key (id)
);
comment on column element_compositions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column element_compositions.created_at is 'Timestamp when the record was created';
comment on column element_compositions.created_by is 'Identifier of the user or process that created the record';
comment on column element_compositions.updated_at is 'Timestamp when the record was last updated';
comment on column element_compositions.updated_by is 'Identifier of the user or process that last updated the record';
comment on column element_compositions.element_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column element_compositions.first_element_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column element_compositions.operator_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column element_compositions.second_element_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table element_compositions is 'The two primary elements and the operator a compound element is made of';

create table element_operators (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    emoji character varying(32),
    link text,
    meaning text,
    symbol character varying(32),
    "name" character varying(64) not null,
    constraint "UQ_33c9f50056106a8aed107ac7e80" unique ("name"),
    constraint "PK_e0a38c11bb4e992bbb1845d0e19" primary key (id)
);
comment on column element_operators.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column element_operators.created_at is 'Timestamp when the record was created';
comment on column element_operators.created_by is 'Identifier of the user or process that created the record';
comment on column element_operators.updated_at is 'Timestamp when the record was last updated';
comment on column element_operators.updated_by is 'Identifier of the user or process that last updated the record';
comment on column element_operators.emoji is 'The emoji, with any variation selector kept';
comment on column element_operators.link is 'The full URL of a page that explains the row';
comment on column element_operators.meaning is 'What the row means or stands for, in a phrase';
comment on column element_operators.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column element_operators."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table element_operators is 'An element operator';

create table elements (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    direction_id uuid,
    operator_id uuid,
    season_id uuid,
    time_of_day_id uuid,
    world_id uuid,
    constraint "REL_ff52a1f66fa8fdcc3f38739021" unique (subject_id),
    constraint "PK_8ddc95518584d13bd838fe99a77" primary key (id)
);
comment on column elements.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.created_at is 'Timestamp when the record was created';
comment on column elements.created_by is 'Identifier of the user or process that created the record';
comment on column elements.updated_at is 'Timestamp when the record was last updated';
comment on column elements.updated_by is 'Identifier of the user or process that last updated the record';
comment on column elements.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.direction_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.operator_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.season_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.time_of_day_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column elements.world_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table elements is 'The typed row of an element subject';

create table gemstones (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "month" bigint not null,
    subject_id uuid not null,
    color_id uuid not null,
    constraint "REL_798553243bf8a0da9bdb7288b5" unique (subject_id),
    constraint gemstone_month_range check ("month" between 1 and 12),
    constraint "PK_e8d823dfbb540f45034a543fff6" primary key (id)
);
comment on column gemstones.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column gemstones.created_at is 'Timestamp when the record was created';
comment on column gemstones.created_by is 'Identifier of the user or process that created the record';
comment on column gemstones.updated_at is 'Timestamp when the record was last updated';
comment on column gemstones.updated_by is 'Identifier of the user or process that last updated the record';
comment on column gemstones."month" is 'The birth month, 1 (January) to 12 (December)';
comment on column gemstones.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column gemstones.color_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table gemstones is 'The typed row of a gemstone subject';

create table kabbalah_worlds (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_545ca854d8cab41c89a5962606" unique (subject_id),
    constraint "PK_3e01d226fc2c936bb4bf1d69250" primary key (id)
);
comment on column kabbalah_worlds.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column kabbalah_worlds.created_at is 'Timestamp when the record was created';
comment on column kabbalah_worlds.created_by is 'Identifier of the user or process that created the record';
comment on column kabbalah_worlds.updated_at is 'Timestamp when the record was last updated';
comment on column kabbalah_worlds.updated_by is 'Identifier of the user or process that last updated the record';
comment on column kabbalah_worlds.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table kabbalah_worlds is 'The typed row of a Kabbalah world subject';

create table metals (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_127f3cd2ab3b8e9f04a8eaf501" unique (subject_id),
    constraint "PK_5f7546a77e580819aeaab9ea2a8" primary key (id)
);
comment on column metals.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column metals.created_at is 'Timestamp when the record was created';
comment on column metals.created_by is 'Identifier of the user or process that created the record';
comment on column metals.updated_at is 'Timestamp when the record was last updated';
comment on column metals.updated_by is 'Identifier of the user or process that last updated the record';
comment on column metals.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table metals is 'The typed row of a metal subject';

create table numbers (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_fe2e603996c3c7df741cb9e6ea" unique (subject_id),
    constraint "PK_9d74c17d679ae3b50f5251ef762" primary key (id)
);
comment on column numbers.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column numbers.created_at is 'Timestamp when the record was created';
comment on column numbers.created_by is 'Identifier of the user or process that created the record';
comment on column numbers.updated_at is 'Timestamp when the record was last updated';
comment on column numbers.updated_by is 'Identifier of the user or process that last updated the record';
comment on column numbers.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table numbers is 'The typed row of a number subject';

create table seasons (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    emoji character varying(32),
    link text,
    meaning text,
    symbol character varying(32),
    "name" character varying(64) not null,
    constraint "UQ_72fcc25659fefafe9afc816844a" unique ("name"),
    constraint "PK_cb8ed53b5fe109dcd4a4449ec9d" primary key (id)
);
comment on column seasons.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column seasons.created_at is 'Timestamp when the record was created';
comment on column seasons.created_by is 'Identifier of the user or process that created the record';
comment on column seasons.updated_at is 'Timestamp when the record was last updated';
comment on column seasons.updated_by is 'Identifier of the user or process that last updated the record';
comment on column seasons.emoji is 'The emoji, with any variation selector kept';
comment on column seasons.link is 'The full URL of a page that explains the row';
comment on column seasons.meaning is 'What the row means or stands for, in a phrase';
comment on column seasons.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column seasons."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table seasons is 'A season or festival season';

create table time_of_days (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    emoji character varying(32),
    link text,
    meaning text,
    symbol character varying(32),
    "name" character varying(64) not null,
    constraint "UQ_a6c39d510030e08ced5bb8c4fa8" unique ("name"),
    constraint "PK_bd2c3064cb4092785707c419b50" primary key (id)
);
comment on column time_of_days.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column time_of_days.created_at is 'Timestamp when the record was created';
comment on column time_of_days.created_by is 'Identifier of the user or process that created the record';
comment on column time_of_days.updated_at is 'Timestamp when the record was last updated';
comment on column time_of_days.updated_by is 'Identifier of the user or process that last updated the record';
comment on column time_of_days.emoji is 'The emoji, with any variation selector kept';
comment on column time_of_days.link is 'The full URL of a page that explains the row';
comment on column time_of_days.meaning is 'What the row means or stands for, in a phrase';
comment on column time_of_days.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column time_of_days."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table time_of_days is 'A time of day';

alter table astrology_planets add metal_id uuid;

comment on column astrology_planets.metal_id is 'Primary key, a uuidv7 the database assigns on insert';

alter table astrology_signs add element_id uuid;

comment on column astrology_signs.element_id is 'Primary key, a uuidv7 the database assigns on insert';

alter table astrology_planets add constraint "FK_f3918cf355f1581a05c546b8038" foreign key (
    metal_id
) references metals (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_92fad699452df2d74d06728dc08" foreign key (
    element_id
) references elements (id) on delete restrict on update no action;

alter table colors add constraint "FK_9e78bc8135deddb6e3cdceebc13" foreign key (subject_id) references subjects (
    id
) on delete cascade on update no action;

alter table element_compositions add constraint "FK_040be74c13a1814bf2955427d5e" foreign key (
    element_id
) references elements (id) on delete cascade on update no action;

alter table element_compositions add constraint "FK_3ec83a2c11cf19293cec396b863" foreign key (
    first_element_id
) references elements (id) on delete restrict on update no action;

alter table element_compositions add constraint "FK_e4330a32b5be0a9e1d1e042be3f" foreign key (
    operator_id
) references element_operators (id) on delete restrict on update no action;

alter table element_compositions add constraint "FK_a5991c61dfd1238e837adb1e92c" foreign key (
    second_element_id
) references elements (id) on delete restrict on update no action;

alter table elements add constraint "FK_ff52a1f66fa8fdcc3f38739021a" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table elements add constraint "FK_2ea88eb1c6a0d40407962b683b6" foreign key (
    direction_id
) references directions (id) on delete restrict on update no action;

alter table elements add constraint "FK_ef82f596baff0afffc73d348fe5" foreign key (
    operator_id
) references element_operators (id) on delete restrict on update no action;

alter table elements add constraint "FK_98b8057eab7c17f78302eaaddc5" foreign key (season_id) references seasons (
    id
) on delete restrict on update no action;

alter table elements add constraint "FK_ffb5ce3acc1693f529613fa012e" foreign key (
    time_of_day_id
) references time_of_days (id) on delete restrict on update no action;

alter table elements add constraint "FK_e0c33dcf44c4faa9b6c87cf02d9" foreign key (
    world_id
) references kabbalah_worlds (id) on delete restrict on update no action;

alter table gemstones add constraint "FK_798553243bf8a0da9bdb7288b50" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table gemstones add constraint "FK_90020a8c81f8c28683f825b24ad" foreign key (color_id) references colors (
    id
) on delete restrict on update no action;

alter table kabbalah_worlds add constraint "FK_545ca854d8cab41c89a5962606b" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table metals add constraint "FK_127f3cd2ab3b8e9f04a8eaf501d" foreign key (subject_id) references subjects (
    id
) on delete cascade on update no action;

alter table numbers add constraint "FK_fe2e603996c3c7df741cb9e6eac" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;
