set lock_timeout = '10s';

set statement_timeout = '5min';

create table chakras (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    petals bigint not null,
    syllable character varying(16),
    subject_id uuid not null,
    color_id uuid not null,
    element_id uuid not null,
    solfeggio_id uuid not null,
    constraint "REL_5360d38e849253e91d47c00a9b" unique (subject_id),
    constraint chakra_petals_positive check (petals > 0),
    constraint "PK_b54f803c4fd1a838b87e51ff244" primary key (id)
);
comment on column chakras.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column chakras.created_at is 'Timestamp when the record was created';
comment on column chakras.created_by is 'Identifier of the user or process that created the record';
comment on column chakras.updated_at is 'Timestamp when the record was last updated';
comment on column chakras.updated_by is 'Identifier of the user or process that last updated the record';
comment on column chakras.petals is 'The number of petals of the chakra''s lotus';
comment on column chakras.syllable is 'The seed syllable (bija), null for the Crown, which has none';
comment on column chakras.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column chakras.color_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column chakras.element_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column chakras.solfeggio_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table chakras is 'The typed row of a chakra subject';

create table hebrew_letter_classes (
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
    governs character varying(16) not null,
    constraint "UQ_0b8da523c060001bcdcd5aac9b0" unique ("name"),
    constraint hebrew_letter_class_id_governs unique (id, governs),
    constraint hebrew_letter_class_governs_kind check (governs in ('element', 'planet', 'sign')),
    constraint "PK_5f3af63a575f05c1d2d74a7b5cc" primary key (id)
);
comment on column hebrew_letter_classes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letter_classes.created_at is 'Timestamp when the record was created';
comment on column hebrew_letter_classes.created_by is 'Identifier of the user or process that created the record';
comment on column hebrew_letter_classes.updated_at is 'Timestamp when the record was last updated';
comment on column hebrew_letter_classes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column hebrew_letter_classes.emoji is 'The emoji, with any variation selector kept';
comment on column hebrew_letter_classes.link is 'The full URL of a page that explains the row';
comment on column hebrew_letter_classes.meaning is 'What the row means or stands for, in a phrase';
comment on column hebrew_letter_classes.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column hebrew_letter_classes."name" is 'The value''s display name (e.g. ''Spring'')';
comment on column hebrew_letter_classes.governs is 'What the class''s letters govern: an element, a planet or a sign';

comment on table hebrew_letter_classes is 'A class of Hebrew letter and what its letters govern';

create table hebrew_letters (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    governs character varying(16) not null,
    path_number bigint not null,
    subject_id uuid not null,
    element_id uuid,
    first_sefirah_id uuid not null,
    class_id uuid not null,
    planet_id uuid,
    second_sefirah_id uuid not null,
    sign_id uuid,
    constraint "UQ_2d1f7eac09d011c22ef9f29515f" unique (path_number),
    constraint hebrew_letter_path_ends unique (first_sefirah_id, second_sefirah_id),
    constraint "REL_b938a90d75812fb164825330ab" unique (subject_id),
    constraint hebrew_letter_path_ends_differ check (first_sefirah_id <> second_sefirah_id),
    constraint hebrew_letter_path_number_range check (path_number between 11 and 32),
    constraint hebrew_letter_governed_link check (
        (governs = 'element' and element_id is not NULL and planet_id is NULL and sign_id is NULL)
        or (governs = 'planet' and planet_id is not NULL and element_id is NULL and sign_id is NULL)
        or (governs = 'sign' and sign_id is not NULL and element_id is NULL and planet_id is NULL)
    ),
    constraint "PK_3a0815b3fe64ba9b36dea2794b3" primary key (id)
);
comment on column hebrew_letters.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.created_at is 'Timestamp when the record was created';
comment on column hebrew_letters.created_by is 'Identifier of the user or process that created the record';
comment on column hebrew_letters.updated_at is 'Timestamp when the record was last updated';
comment on column hebrew_letters.updated_by is 'Identifier of the user or process that last updated the record';
comment on column hebrew_letters.governs is 'What the letter governs, copied from its class by the composite key';
comment on column hebrew_letters.path_number is 'The number of the letter''s path on the Tree of Life, 11 to 32';
comment on column hebrew_letters.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.element_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.first_sefirah_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.class_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.planet_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.second_sefirah_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column hebrew_letters.sign_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table hebrew_letters is 'The typed row of a Hebrew letter subject, one path of the Tree';

create table rune_aetts (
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
    constraint "UQ_80f1fbdb3a82ef84a50c4e85500" unique ("name"),
    constraint "PK_1149b8a247911b86cd74a6dc16e" primary key (id)
);
comment on column rune_aetts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column rune_aetts.created_at is 'Timestamp when the record was created';
comment on column rune_aetts.created_by is 'Identifier of the user or process that created the record';
comment on column rune_aetts.updated_at is 'Timestamp when the record was last updated';
comment on column rune_aetts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column rune_aetts.emoji is 'The emoji, with any variation selector kept';
comment on column rune_aetts.link is 'The full URL of a page that explains the row';
comment on column rune_aetts.meaning is 'What the row means or stands for, in a phrase';
comment on column rune_aetts.symbol is 'The typographic symbol or glyph, with any variation selector kept';
comment on column rune_aetts."name" is 'The value''s display name (e.g. ''Spring'')';

comment on table rune_aetts is 'An aett of the Elder Futhark';

create table runes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    letter character varying(8) not null,
    subject_id uuid not null,
    aett_id uuid not null,
    constraint "REL_c2a42a785f1759698d2cee8bb2" unique (subject_id),
    constraint "PK_fe63e14803e457fb720373abfa8" primary key (id)
);
comment on column runes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column runes.created_at is 'Timestamp when the record was created';
comment on column runes.created_by is 'Identifier of the user or process that created the record';
comment on column runes.updated_at is 'Timestamp when the record was last updated';
comment on column runes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column runes.letter is 'The Latin transliteration of the rune (e.g. ''Th'')';
comment on column runes.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column runes.aett_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table runes is 'The typed row of a rune subject';

create table sefirahs (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    hebrew_name character varying(16) not null,
    latin_name character varying(32) not null,
    subject_id uuid not null,
    chakra_id uuid not null,
    color_id uuid not null,
    world_id uuid not null,
    constraint "REL_32340e54999266e5a509d71587" unique (subject_id),
    constraint "PK_8cc4c18ac5d5e2fb000014e244d" primary key (id)
);
comment on column sefirahs.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sefirahs.created_at is 'Timestamp when the record was created';
comment on column sefirahs.created_by is 'Identifier of the user or process that created the record';
comment on column sefirahs.updated_at is 'Timestamp when the record was last updated';
comment on column sefirahs.updated_by is 'Identifier of the user or process that last updated the record';
comment on column sefirahs.hebrew_name is 'The Sefirah''s name in Hebrew letters';
comment on column sefirahs.latin_name is 'The Sefirah''s Latin name (e.g. ''Corona'')';
comment on column sefirahs.subject_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sefirahs.chakra_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sefirahs.color_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column sefirahs.world_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table sefirahs is 'The typed row of a Sefirah subject';

create table solfeggios (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    interval_emoji character varying(32) not null,
    interval_name character varying(32) not null,
    mode_name character varying(32) not null,
    pitch character varying(8) not null,
    ratio_denominator bigint not null,
    ratio_numerator bigint not null,
    tonal_function character varying(32) not null,
    subject_id uuid not null,
    constraint "REL_260eb41a6debfaaa6ce21e6939" unique (subject_id),
    constraint solfeggio_ratio_positive check (ratio_numerator > 0 and ratio_denominator > 0),
    constraint "PK_d9f0498305bbc9e15f5460b80bf" primary key (id)
);
comment on column solfeggios.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column solfeggios.created_at is 'Timestamp when the record was created';
comment on column solfeggios.created_by is 'Identifier of the user or process that created the record';
comment on column solfeggios.updated_at is 'Timestamp when the record was last updated';
comment on column solfeggios.updated_by is 'Identifier of the user or process that last updated the record';
comment on column solfeggios.interval_emoji is 'The emoji of the interval above the tonic';
comment on column solfeggios.interval_name is 'The interval above the tonic (e.g. ''Major 2nd'')';
comment on column solfeggios.mode_name is 'The mode that starts on this tone (e.g. ''Dorian'')';
comment on column solfeggios.pitch is 'The pitch class in the key of C (e.g. ''D'')';
comment on column solfeggios.ratio_denominator is 'The denominator of the frequency ratio to the tonic';
comment on column solfeggios.ratio_numerator is 'The numerator of the frequency ratio to the tonic';
comment on column solfeggios.tonal_function is 'The tone''s function in the scale (e.g. ''Dominant'')';
comment on column solfeggios.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table solfeggios is 'The typed row of a Solfeggio subject, which is a tone';

alter table chakras add constraint "FK_5360d38e849253e91d47c00a9b8" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table chakras add constraint "FK_d4e733a5c754c6beeda948e7649" foreign key (color_id) references colors (
    id
) on delete restrict on update no action;

alter table chakras add constraint "FK_04bc34be446ff0135121aec92c6" foreign key (
    element_id
) references elements (id) on delete restrict on update no action;

alter table chakras add constraint "FK_e097bb9151b98d570e3a012d99e" foreign key (
    solfeggio_id
) references solfeggios (id) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_b938a90d75812fb164825330ab7" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table hebrew_letters add constraint "FK_5fbdcabf617fe1a4851aa36ddc0" foreign key (
    element_id
) references elements (id) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_c3f55a61780a46044e495fb07cd" foreign key (
    first_sefirah_id
) references sefirahs (id) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_9884f1bf7869518c437d3813506" foreign key (
    class_id, governs
) references hebrew_letter_classes (id, governs) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_0491b109b92ff86a895e2d93745" foreign key (
    planet_id
) references astrology_planets (id) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_0c828ccb72d9cc8e2f31ed41bde" foreign key (
    second_sefirah_id
) references sefirahs (id) on delete restrict on update no action;

alter table hebrew_letters add constraint "FK_a06e634e6001f91f906a9890d6e" foreign key (
    sign_id
) references astrology_signs (id) on delete restrict on update no action;

alter table runes add constraint "FK_c2a42a785f1759698d2cee8bb22" foreign key (subject_id) references subjects (
    id
) on delete cascade on update no action;

alter table runes add constraint "FK_0d41e267b90cbd52f98b7d0558c" foreign key (aett_id) references rune_aetts (
    id
) on delete restrict on update no action;

alter table sefirahs add constraint "FK_32340e54999266e5a509d71587d" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;

alter table sefirahs add constraint "FK_6429a68cd5e798e97ba51261776" foreign key (chakra_id) references chakras (
    id
) on delete restrict on update no action;

alter table sefirahs add constraint "FK_14d74c97ab8b52e6c3b4832703f" foreign key (color_id) references colors (
    id
) on delete restrict on update no action;

alter table sefirahs add constraint "FK_3d4b03f6f0fc111f2b0be9ae150" foreign key (
    world_id
) references kabbalah_worlds (id) on delete restrict on update no action;

alter table solfeggios add constraint "FK_260eb41a6debfaaa6ce21e6939f" foreign key (
    subject_id
) references subjects (id) on delete cascade on update no action;
