set lock_timeout = '10s';

set statement_timeout = '5min';

create table body_regions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    sign_id uuid not null,
    constraint body_region_sign unique (sign_id),
    constraint "REL_0eefaceb30cabc7eb2ef3cc237" unique (subject_id),
    constraint "PK_1619263684e2d3a6f7036757b51" primary key (id)
);
comment on column body_regions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column body_regions.created_at is 'Timestamp when the record was created';
comment on column body_regions.created_by is 'Identifier of the user or process that created the record';
comment on column body_regions.updated_at is 'Timestamp when the record was last updated';
comment on column body_regions.updated_by is 'Identifier of the user or process that last updated the record';
comment on column body_regions.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column body_regions.sign_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table body_regions is 'The typed row of a body region subject';

create table angelic_choirs (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    latin_name character varying(64) not null,
    subject_id uuid not null,
    sphere_id uuid not null,
    constraint "REL_0bdfbbd2b5e3bf086cdfc54472" unique (subject_id),
    constraint "PK_c180538752a8d097255bc8a2a96" primary key (id)
);
comment on column angelic_choirs.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column angelic_choirs.created_at is 'Timestamp when the record was created';
comment on column angelic_choirs.created_by is 'Identifier of the user or process that created the record';
comment on column angelic_choirs.updated_at is 'Timestamp when the record was last updated';
comment on column angelic_choirs.updated_by is 'Identifier of the user or process that last updated the record';
comment on column angelic_choirs.latin_name is 'The Latin name of the choir (e.g. ''Seraphini'')';
comment on column angelic_choirs.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column angelic_choirs.sphere_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table angelic_choirs is 'The typed row of an angelic choir subject';

create table choir_spheres (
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
    constraint "UQ_14eb254d6d20ed03fb552d78084" unique ("name"),
    constraint "PK_c74fb2b86dfa3753a3a94be43bc" primary key (id)
);
comment on column choir_spheres.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column choir_spheres.created_at is 'Timestamp when the record was created';
comment on column choir_spheres.created_by is 'Identifier of the user or process that created the record';
comment on column choir_spheres.updated_at is 'Timestamp when the record was last updated';
comment on column choir_spheres.updated_by is 'Identifier of the user or process that last updated the record';
comment on column choir_spheres.emoji is 'The emoji, with any variation selector kept';
comment on column choir_spheres.link is 'The full URL of a page that explains the row';
comment on column choir_spheres.meaning is 'What the row means or stands for, in a phrase';
comment on column choir_spheres.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column choir_spheres."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table choir_spheres is 'A sphere of angelic choirs';

create table sins (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    latin_name character varying(64) not null,
    subject_id uuid not null,
    virtue_id uuid not null,
    constraint sin_virtue unique (virtue_id),
    constraint "REL_16a81950465011de2aa7171f95" unique (subject_id),
    constraint "PK_7d0f6afedb0ff4610700b73447e" primary key (id)
);
comment on column sins.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sins.created_at is 'Timestamp when the record was created';
comment on column sins.created_by is 'Identifier of the user or process that created the record';
comment on column sins.updated_at is 'Timestamp when the record was last updated';
comment on column sins.updated_by is 'Identifier of the user or process that last updated the record';
comment on column sins.latin_name is 'The Latin name of the sin (e.g. ''Superbia'')';
comment on column sins.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sins.virtue_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table sins is 'The typed row of a sin subject';

create table virtues (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    latin_name character varying(64) not null,
    subject_id uuid not null,
    constraint "REL_debd92fd5b2af68d01a218cbd7" unique (subject_id),
    constraint "PK_3b3e0a9b9072489dcb1490b28a8" primary key (id)
);
comment on column virtues.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column virtues.created_at is 'Timestamp when the record was created';
comment on column virtues.created_by is 'Identifier of the user or process that created the record';
comment on column virtues.updated_at is 'Timestamp when the record was last updated';
comment on column virtues.updated_by is 'Identifier of the user or process that last updated the record';
comment on column virtues.latin_name is 'The Latin name of the virtue (e.g. ''Humilitas'')';
comment on column virtues.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table virtues is 'The typed row of a virtue subject';

create table hand_fingers (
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
    constraint "UQ_760ced991fb72a8e90435d56ad6" unique ("name"),
    constraint "PK_c7f4110f745e66b6d2ba8d0c5e4" primary key (id)
);
comment on column hand_fingers.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_fingers.created_at is 'Timestamp when the record was created';
comment on column hand_fingers.created_by is 'Identifier of the user or process that created the record';
comment on column hand_fingers.updated_at is 'Timestamp when the record was last updated';
comment on column hand_fingers.updated_by is 'Identifier of the user or process that last updated the record';
comment on column hand_fingers.emoji is 'The emoji, with any variation selector kept';
comment on column hand_fingers.link is 'The full URL of a page that explains the row';
comment on column hand_fingers.meaning is 'What the row means or stands for, in a phrase';
comment on column hand_fingers.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column hand_fingers."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table hand_fingers is 'A finger of the hand';

create table hand_phalanxes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "position" bigint not null,
    subject_id uuid not null,
    finger_id uuid not null,
    constraint hand_phalanx_finger_position unique (finger_id, "position"),
    constraint "REL_22fa4e97596f6603f4c2472749" unique (subject_id),
    constraint hand_phalanx_position_range check ("position" between 1 and 3),
    constraint "PK_02bdd3dc4a204b20cb8f2626558" primary key (id)
);
comment on column hand_phalanxes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_phalanxes.created_at is 'Timestamp when the record was created';
comment on column hand_phalanxes.created_by is 'Identifier of the user or process that created the record';
comment on column hand_phalanxes.updated_at is 'Timestamp when the record was last updated';
comment on column hand_phalanxes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column hand_phalanxes."position" is 'Which phalanx of the finger this is, 1 to 3 (First, Second, Third)';
comment on column hand_phalanxes.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_phalanxes.finger_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table hand_phalanxes is 'The typed row of a hand phalanx subject';

create table hand_regions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    finger_id uuid,
    planet_id uuid,
    constraint hand_region_planet unique (planet_id),
    constraint hand_region_finger unique (finger_id),
    constraint "REL_c15fec7941b113ad5895b4668e" unique (subject_id),
    constraint "PK_2c44b71b62894f2b96f5aeb18d5" primary key (id)
);
comment on column hand_regions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_regions.created_at is 'Timestamp when the record was created';
comment on column hand_regions.created_by is 'Identifier of the user or process that created the record';
comment on column hand_regions.updated_at is 'Timestamp when the record was last updated';
comment on column hand_regions.updated_by is 'Identifier of the user or process that last updated the record';
comment on column hand_regions.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_regions.finger_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hand_regions.planet_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table hand_regions is 'The typed row of a hand region subject';

create table palm_lines (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    subject_id uuid not null,
    constraint "REL_321a89ffa27ca7c3788cac6c90" unique (subject_id),
    constraint "PK_c4449d4dd111244eecaf214d15f" primary key (id)
);
comment on column palm_lines.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column palm_lines.created_at is 'Timestamp when the record was created';
comment on column palm_lines.created_by is 'Identifier of the user or process that created the record';
comment on column palm_lines.updated_at is 'Timestamp when the record was last updated';
comment on column palm_lines.updated_by is 'Identifier of the user or process that last updated the record';
comment on column palm_lines.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table palm_lines is 'The typed row of a palm line subject';

alter table body_regions add constraint "FK_0eefaceb30cabc7eb2ef3cc237c" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table body_regions add constraint "FK_cb0fc8fdd214f71cdfc1a01ddda" foreign key (
    sign_id
) references astrology_signs (id) on delete restrict on update no action;

alter table angelic_choirs add constraint "FK_0bdfbbd2b5e3bf086cdfc544726" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table angelic_choirs add constraint "FK_aec693c25b18a95fc2f98bdfc1e" foreign key (
    sphere_id
) references choir_spheres (id) on delete restrict on update no action;

alter table sins add constraint "FK_16a81950465011de2aa7171f95e" foreign key (subject_id) references subjects (
    id
) on delete cascade on update no action;

alter table sins add constraint "FK_f82d3067aff0815b5134e524604" foreign key (virtue_id) references virtues (
    id
) on delete restrict on update no action;

alter table virtues add constraint "FK_debd92fd5b2af68d01a218cbd7b" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table hand_phalanxes add constraint "FK_22fa4e97596f6603f4c24727491" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table hand_phalanxes add constraint "FK_ded7577fe9c2b022b48bccd0572" foreign key (
    finger_id
) references hand_fingers (id) on delete restrict on update no action;

alter table hand_regions add constraint "FK_c15fec7941b113ad5895b4668ed" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table hand_regions add constraint "FK_340ed7a4c6df53ef7d4bb713448" foreign key (
    finger_id
) references hand_fingers (id) on delete restrict on update no action;

alter table hand_regions add constraint "FK_3668e9f77ae52f74093a385d823" foreign key (
    planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table palm_lines add constraint "FK_321a89ffa27ca7c3788cac6c90b" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;
