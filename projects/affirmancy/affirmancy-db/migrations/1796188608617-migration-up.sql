set lock_timeout = '10s';

set statement_timeout = '5min';

create table aspect_classes (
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
    constraint "UQ_084b81adb9fca72117c3d043a09" unique ("name"),
    constraint "PK_8010555b6495416b2890e9929cf" primary key (id)
);
comment on column aspect_classes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column aspect_classes.created_at is 'Timestamp when the record was created';
comment on column aspect_classes.created_by is 'Identifier of the user or process that created the record';
comment on column aspect_classes.updated_at is 'Timestamp when the record was last updated';
comment on column aspect_classes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column aspect_classes.emoji is 'The emoji, with any variation selector kept';
comment on column aspect_classes.link is 'The full URL of a page that explains the row';
comment on column aspect_classes.meaning is 'What the row means or stands for, in a phrase';
comment on column aspect_classes.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column aspect_classes."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table aspect_classes is 'A class of astrology aspect';

create table astrology_aspects (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    angle numeric(6, 2) not null,
    fraction_denominator bigint not null,
    fraction_numerator bigint not null,
    subject_id uuid not null,
    aspect_class_id uuid not null,
    constraint "REL_8d0e56092339bb1df11fce3ebc" unique (subject_id),
    constraint astrology_aspect_fraction_positive check (fraction_numerator > 0 and fraction_denominator > 0),
    constraint astrology_aspect_angle_range check (angle >= 0 and angle < 360),
    constraint "PK_5ee019344e2488b845351efd939" primary key (id)
);
comment on column astrology_aspects.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_aspects.created_at is 'Timestamp when the record was created';
comment on column astrology_aspects.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_aspects.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_aspects.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_aspects.angle is 'The angle between the two points, in degrees';
comment on column astrology_aspects.fraction_denominator is 'The denominator of the aspect''s fraction of a circle';
comment on column astrology_aspects.fraction_numerator is 'The numerator of the aspect''s fraction of a circle';
comment on column astrology_aspects.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_aspects.aspect_class_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_aspects is 'The typed row of an astrology aspect subject';

create table astrology_asteroids (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_4e3ff5e2c60df24be38b0c8dd0" unique (subject_id),
    constraint "PK_0aac70ce33bfe12459b6bf1c27b" primary key (id)
);
comment on column astrology_asteroids.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_asteroids.created_at is 'Timestamp when the record was created';
comment on column astrology_asteroids.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_asteroids.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_asteroids.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_asteroids.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_asteroids is 'The typed row of an astrology asteroid subject';

create table astrology_houses (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_af8b419f493415442d297d0a6f" unique (subject_id),
    constraint "PK_1a559775e2c11d610712840a6fe" primary key (id)
);
comment on column astrology_houses.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_houses.created_at is 'Timestamp when the record was created';
comment on column astrology_houses.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_houses.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_houses.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_houses.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_houses is 'The typed row of an astrology house subject';

create table astrology_nodes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_7835192e2a7fd0d562cd67c14b" unique (subject_id),
    constraint "PK_f1df008a52c8571fadac392aae0" primary key (id)
);
comment on column astrology_nodes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_nodes.created_at is 'Timestamp when the record was created';
comment on column astrology_nodes.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_nodes.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_nodes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_nodes.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_nodes is 'The typed row of an astrology node subject';

create table astrology_planets (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_9e133060c93759c39cd77e9ca3" unique (subject_id),
    constraint "PK_cf5e4bd0270c6052b7404b459df" primary key (id)
);
comment on column astrology_planets.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_planets.created_at is 'Timestamp when the record was created';
comment on column astrology_planets.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_planets.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_planets.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_planets.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_planets is 'The typed row of an astrology planet subject';

create table astrology_signs (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    detriment_planet_id uuid,
    domicile_planet_id uuid,
    exaltation_planet_id uuid,
    fall_planet_id uuid,
    modality_id uuid,
    polarity_id uuid,
    constraint "REL_bc74a8a1b6bd8081b0e49f309f" unique (subject_id),
    constraint "PK_42e47b3a6377c2551512c0fdc48" primary key (id)
);
comment on column astrology_signs.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.created_at is 'Timestamp when the record was created';
comment on column astrology_signs.created_by is 'Identifier of the user or process that created the record';
comment on column astrology_signs.updated_at is 'Timestamp when the record was last updated';
comment on column astrology_signs.updated_by is 'Identifier of the user or process that last updated the record';
comment on column astrology_signs.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.detriment_planet_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.domicile_planet_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.exaltation_planet_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.fall_planet_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.modality_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column astrology_signs.polarity_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table astrology_signs is 'The typed row of an astrology sign subject';

create table modalities (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    chemical character varying(32) not null,
    subject_id uuid not null,
    constraint "REL_8670f65054018b339e61af6c1a" unique (subject_id),
    constraint "PK_4135bf3c2e5bb971c20b08bbef1" primary key (id)
);
comment on column modalities.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column modalities.created_at is 'Timestamp when the record was created';
comment on column modalities.created_by is 'Identifier of the user or process that created the record';
comment on column modalities.updated_at is 'Timestamp when the record was last updated';
comment on column modalities.updated_by is 'Identifier of the user or process that last updated the record';
comment on column modalities.chemical is 'The alchemical element of the modality (e.g. ''Sulfur'')';
comment on column modalities.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table modalities is 'The typed row of a modality subject';

create table polarities (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_aa6800233516fb3fc9731414c4" unique (subject_id),
    constraint "PK_b6fa029c6c73fff6a120b50c48a" primary key (id)
);
comment on column polarities.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column polarities.created_at is 'Timestamp when the record was created';
comment on column polarities.created_by is 'Identifier of the user or process that created the record';
comment on column polarities.updated_at is 'Timestamp when the record was last updated';
comment on column polarities.updated_by is 'Identifier of the user or process that last updated the record';
comment on column polarities.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table polarities is 'The typed row of a polarity subject';

create table weekdays (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    planet_id uuid not null,
    constraint "REL_96ffd48fd1e1e32829095be6a5" unique (subject_id),
    constraint "PK_ff746550a4920cf6773b53177e4" primary key (id)
);
comment on column weekdays.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column weekdays.created_at is 'Timestamp when the record was created';
comment on column weekdays.created_by is 'Identifier of the user or process that created the record';
comment on column weekdays.updated_at is 'Timestamp when the record was last updated';
comment on column weekdays.updated_by is 'Identifier of the user or process that last updated the record';
comment on column weekdays.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column weekdays.planet_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table weekdays is 'The typed row of a weekday subject';

alter table astrology_aspects add constraint "FK_8d0e56092339bb1df11fce3ebc0" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_aspects add constraint "FK_e957d28a52161550ae8d1ecb25a" foreign key (
    aspect_class_id
) references aspect_classes (id) on delete restrict on update no action;

alter table astrology_asteroids add constraint "FK_4e3ff5e2c60df24be38b0c8dd04" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_houses add constraint "FK_af8b419f493415442d297d0a6f2" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_nodes add constraint "FK_7835192e2a7fd0d562cd67c14b6" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_planets add constraint "FK_9e133060c93759c39cd77e9ca3d" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_signs add constraint "FK_bc74a8a1b6bd8081b0e49f309fd" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table astrology_signs add constraint "FK_bb724c22cab826fa8e9110ed145" foreign key (
    detriment_planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_1b6cda2145dc1e80eb69414d702" foreign key (
    domicile_planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_1c27215be748eb69f5594d29549" foreign key (
    exaltation_planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_947cf8be1ef1274422648360cad" foreign key (
    fall_planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_dfcd96d52b55a698ac95c792554" foreign key (
    modality_id
) references modalities (id) on delete restrict on update no action;

alter table astrology_signs add constraint "FK_a9ae5a938dda6428080a356caf0" foreign key (
    polarity_id
) references polarities (id) on delete restrict on update no action;

alter table modalities add constraint "FK_8670f65054018b339e61af6c1a0" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table polarities add constraint "FK_aa6800233516fb3fc9731414c4b" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table weekdays add constraint "FK_96ffd48fd1e1e32829095be6a56" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table weekdays add constraint "FK_3633a96d5b73771f1caaaab5d71" foreign key (
    planet_id
) references astrology_planets (id) on delete restrict on update no action;
