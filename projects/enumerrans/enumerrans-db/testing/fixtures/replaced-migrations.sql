-- The enumerrans schema as the three migrations the baseline replaced left it,
-- with the record TypeORM kept of them in its `migrations` table.
-- `filters.numbers` is `bytea` here, not the bitmap type those migrations used,
-- so this builds on an image without that extension. No test reads the column.
insert into migrations ("timestamp", "name") values
    (1797114638828, 'Migration1797114638828'),
    (1797144194559, 'Migration1797144194559'),
    (1797200000000, 'Migration1797200000000');

create table group_edges (
    source_node uuid not null,
    target_node uuid not null,
    constraint "PK_b498219f9734ef156c3017d4380" primary key (source_node, target_node)
);

create index group_edges_source_node on group_edges (source_node);

create index group_edges_target_node on group_edges (target_node);

create table "groups" (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" text not null,
    note text not null,
    rank smallint not null default '0',
    slug text not null,
    is_filterable boolean not null default true,
    is_groupable boolean not null default true,
    is_selectable boolean not null default true,
    is_sortable boolean not null default true,
    field text,
    kind text not null,
    tag_id uuid,
    width double precision,
    constraint groups_kind check (kind in ('field-range', 'field-value', 'number-range', 'tag')),
    constraint "PK_659d1483316afb28afd3a90646e" primary key (id)
);
comment on column "groups".id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column "groups".created_at is 'Timestamp when the record was created';
comment on column "groups".created_by is 'Identifier of the user or process that created the record';
comment on column "groups".updated_at is 'Timestamp when the record was last updated';
comment on column "groups".updated_by is 'Identifier of the user or process that last updated the record';

create unique index groups_natural_key on "groups" (slug);

create table oeis_sequences (
    id text not null,
    "name" text not null,
    note text not null,
    rank smallint not null default '0',
    constraint "PK_ca99212f660d8f1a7ca40ca1649" primary key (id)
);

create table group_oeis_sequences (
    group_id uuid not null,
    oeis_sequence_id text not null,
    constraint "PK_8505b579a183c575088ba67ac56" primary key (group_id, oeis_sequence_id)
);

create table tag_edges (
    source_node uuid not null,
    target_node uuid not null,
    constraint "PK_8e16cde87013a53469ef6c56f5e" primary key (source_node, target_node)
);

create index tag_edges_source_node on tag_edges (source_node);

create index tag_edges_target_node on tag_edges (target_node);

create table tags (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" text not null,
    note text not null,
    rank smallint not null default '0',
    slug text not null,
    is_filterable boolean not null default true,
    is_groupable boolean not null default true,
    is_selectable boolean not null default true,
    is_sortable boolean not null default true,
    constraint "PK_e7dc17249a1148a1970748eda99" primary key (id)
);
comment on column tags.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column tags.created_at is 'Timestamp when the record was created';
comment on column tags.created_by is 'Identifier of the user or process that created the record';
comment on column tags.updated_at is 'Timestamp when the record was last updated';
comment on column tags.updated_by is 'Identifier of the user or process that last updated the record';

create unique index tags_natural_key on tags (slug);

create table tag_oeis_sequences (
    oeis_sequence_id text not null,
    tag_id uuid not null,
    constraint "PK_3e20b90dd2ea3c1b57b7e05166f" primary key (oeis_sequence_id, tag_id)
);

create table filters (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    count bigint not null,
    "end" double precision,
    group_id uuid not null,
    is_heading boolean not null default true,
    numbers bytea not null,
    slug text not null,
    "start" double precision,
    tag_id uuid,
    "value" double precision,
    constraint filters_pin check (
        (tag_id is not null and "value" is null and "start" is null)
        or (tag_id is null and "value" is not null and "start" is null)
        or (tag_id is null and "value" is null and "start" is not null)
    ),
    constraint "PK_0a3564db8ce9b0dcb991598944c" primary key (id)
);
comment on column filters.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column filters.created_at is 'Timestamp when the record was created';
comment on column filters.created_by is 'Identifier of the user or process that created the record';
comment on column filters.updated_at is 'Timestamp when the record was last updated';
comment on column filters.updated_by is 'Identifier of the user or process that last updated the record';

create unique index filters_group_slug on filters (group_id, slug);

create unique index filters_natural_key on filters (group_id, tag_id, "value", "start") nulls not distinct;

create table measures (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" text not null,
    note text not null,
    rank smallint not null default '0',
    slug text not null,
    "aggregate" text,
    "expression" text,
    icon text not null,
    unit text not null,
    constraint measures_unit check (unit in ('count', 'none')),
    constraint measures_aggregate check ("aggregate" in ('max', 'sum')),
    constraint "PK_ec34a47385441849095def20546" primary key (id)
);
comment on column measures.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column measures.created_at is 'Timestamp when the record was created';
comment on column measures.created_by is 'Identifier of the user or process that created the record';
comment on column measures.updated_at is 'Timestamp when the record was last updated';
comment on column measures.updated_by is 'Identifier of the user or process that last updated the record';

create unique index measures_natural_key on measures (slug);

create table metrics (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" text not null,
    note text not null,
    rank smallint not null default '0',
    slug text not null,
    expression_id uuid,
    icon text not null,
    unit text not null,
    constraint metrics_unit check (unit in ('count', 'none')),
    constraint "PK_5283cad666a83376e28a715bf0e" primary key (id)
);
comment on column metrics.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column metrics.created_at is 'Timestamp when the record was created';
comment on column metrics.created_by is 'Identifier of the user or process that created the record';
comment on column metrics.updated_at is 'Timestamp when the record was last updated';
comment on column metrics.updated_by is 'Identifier of the user or process that last updated the record';

create unique index metrics_expression_id on metrics (expression_id);

create unique index metrics_natural_key on metrics (slug);

create table metric_expressions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    kind text not null,
    measure_id uuid,
    metric_id uuid,
    "operator" text,
    parent_id uuid,
    "position" smallint not null,
    constraint metric_expressions_kind check (
        (kind = 'measure' and measure_id is not null)
        or (kind = 'metric' and metric_id is not null)
        or (kind = 'operator' and "operator" is not null)
    ),
    constraint "PK_724c7b31fb18c0c65db6d39965c" primary key (id)
);
comment on column metric_expressions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column metric_expressions.created_at is 'Timestamp when the record was created';
comment on column metric_expressions.created_by is 'Identifier of the user or process that created the record';
comment on column metric_expressions.updated_at is 'Timestamp when the record was last updated';
comment on column metric_expressions.updated_by is 'Identifier of the user or process that last updated the record';

create unique index metric_expressions_natural_key on metric_expressions (id);

create unique index metric_expressions_parent_position on metric_expressions (
    parent_id, "position"
) where parent_id is not null;

create table numbers (
    abundancy double precision not null,
    abundancy_denominator bigint not null,
    abundancy_numerator bigint not null,
    aliquot_length smallint,
    aliquot_sum bigint not null,
    bi_unitary_divisor_sum bigint not null,
    divisor_count smallint not null,
    divisor_sum bigint not null,
    infinitary_divisor_sum bigint not null,
    quasi_aliquot_length smallint,
    quasi_aliquot_sum bigint not null,
    unitary_aliquot_sum bigint not null,
    unitary_divisor_count smallint not null,
    unitary_divisor_sum bigint not null,
    "value" bigint not null,
    constraint "PK_f802f3f34ccb58eb0f0c130aff2" primary key ("value")
);

create table divisor_edges (
    "source" bigint not null,
    "target" bigint not null,
    constraint "PK_8f578747d6805928a011b8f44d5" primary key ("source", "target")
);

create index divisor_edges_target on divisor_edges ("target");

create table aliquot_edges (
    kind text not null,
    "source" bigint not null,
    "target" bigint not null,
    constraint aliquot_edges_kind check (kind in ('aliquot', 'quasi-aliquot')),
    constraint "PK_8ac19874bd23ff0a34d4a9eccf6" primary key (kind, "source")
);

create index aliquot_edges_target on aliquot_edges ("target");

create table metric_expressions_closure (
    ancestor_id uuid not null,
    descendant_id uuid not null,
    constraint "PK_317f275950bb7a558756794a7d6" primary key (ancestor_id, descendant_id)
);

create index "IDX_4dd9ee9dd9e246b4cbe04f14e7" on metric_expressions_closure (ancestor_id);

create index "IDX_4c8cc112ad12a06cebe2d12f45" on metric_expressions_closure (descendant_id);

alter table group_edges add constraint "FK_d69d5b0bdab9b7246c7c5dee058" foreign key (
    source_node
) references "groups" (id) on delete cascade on update no action;

alter table group_edges add constraint "FK_b7dfff75fb663ea471c0b9ca7e9" foreign key (
    target_node
) references "groups" (id) on delete cascade on update no action;

alter table "groups" add constraint "FK_2647b9d272be5e2c06318131d19" foreign key (tag_id) references tags (
    id
) on delete restrict on update no action;

alter table group_oeis_sequences add constraint "FK_c7e4657a1359eba37f78d665169" foreign key (
    group_id
) references "groups" (id) on delete cascade on update no action;

alter table group_oeis_sequences add constraint "FK_f734a7ef828cb19f4c88e2141db" foreign key (
    oeis_sequence_id
) references oeis_sequences (id) on delete cascade on update no action;

alter table tag_edges add constraint "FK_57008c88a60a908ca4b8bbf5807" foreign key (source_node) references tags (
    id
) on delete cascade on update no action;

alter table tag_edges add constraint "FK_4ebc4574b20762da23f596a8303" foreign key (target_node) references tags (
    id
) on delete cascade on update no action;

alter table tag_oeis_sequences add constraint "FK_e197c3292a2716ae179a2a230c2" foreign key (
    oeis_sequence_id
) references oeis_sequences (id) on delete cascade on update no action;

alter table tag_oeis_sequences add constraint "FK_6292a57509b7edc7c7ea2e80168" foreign key (
    tag_id
) references tags (id) on delete cascade on update no action;

alter table filters add constraint "FK_c2d12bbd0b40be55bb870aa49e4" foreign key (group_id) references "groups" (
    id
) on delete cascade on update no action;

alter table filters add constraint "FK_28625f33a212f5719317e3e1c46" foreign key (tag_id) references tags (
    id
) on delete cascade on update no action;

alter table metrics add constraint "FK_8661e41337b8db4934b3a1e62ec" foreign key (
    expression_id
) references metric_expressions (id) on delete set null on update no action;

alter table metric_expressions add constraint "FK_d6378a0ab39be61f7ef0066c09a" foreign key (
    measure_id
) references measures (id) on delete restrict on update no action;

alter table metric_expressions add constraint "FK_99e1eaba42385dcb9548092b6a8" foreign key (
    metric_id
) references metrics (id) on delete restrict on update no action;

alter table metric_expressions add constraint "FK_eebfca0101b6bb9b9f3ec2cc108" foreign key (
    parent_id
) references metric_expressions (id) on delete cascade on update no action;

alter table divisor_edges add constraint "FK_58059bef8c15e0f1fed8fa6d6bc" foreign key (
    "source"
) references numbers ("value") on delete cascade on update no action;

alter table divisor_edges add constraint "FK_5a596d080e3552c08ce0c55050e" foreign key (
    "target"
) references numbers ("value") on delete cascade on update no action;

alter table aliquot_edges add constraint "FK_28ad62c576da1dafc1b4f609aee" foreign key (
    "source"
) references numbers ("value") on delete cascade on update no action;

alter table metric_expressions_closure add constraint "FK_4dd9ee9dd9e246b4cbe04f14e7c" foreign key (
    ancestor_id
) references metric_expressions (id) on delete cascade on update no action;

alter table metric_expressions_closure add constraint "FK_4c8cc112ad12a06cebe2d12f45e" foreign key (
    descendant_id
) references metric_expressions (id) on delete cascade on update no action;

create or replace function tag_edges_guard() returns trigger language plpgsql as $$
BEGIN
  IF NEW.source_node = NEW.target_node OR EXISTS (
    WITH RECURSIVE below AS (
      SELECT NEW.target_node AS id
      UNION
      SELECT e.target_node FROM below AS b INNER JOIN tag_edges AS e ON e.source_node = b.id
    )
    SELECT 1 FROM below WHERE id = NEW.source_node
  ) THEN
    RAISE check_violation USING MESSAGE = format(
      'tag edge %s to %s would make the tag graph cyclic', NEW.source_node, NEW.target_node
    );
  END IF;
  IF EXISTS (
    SELECT 1 FROM tag_edges AS e
    INNER JOIN tags AS sibling ON sibling.id = e.target_node
    INNER JOIN tags AS child ON child.id = NEW.target_node
    WHERE e.source_node = NEW.source_node AND e.target_node <> NEW.target_node
      AND (sibling.name = child.name OR sibling.slug = child.slug)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'tag %s has a sibling with the same name or slug under %s', NEW.target_node, NEW.source_node
    );
  END IF;
  RETURN NEW;
END $$;

create trigger tag_edges_guard before insert or update on tag_edges
for each row execute function tag_edges_guard();

create or replace function tags_root_guard() returns trigger language plpgsql as $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tag_edges WHERE target_node = NEW.id) AND EXISTS (
    SELECT 1 FROM tags AS other
    WHERE other.id <> NEW.id AND (other.name = NEW.name OR other.slug = NEW.slug)
      AND NOT EXISTS (SELECT 1 FROM tag_edges WHERE target_node = other.id)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'tag %s shares its name or slug with another root', NEW.id
    );
  END IF;
  RETURN NULL;
END $$;

create constraint trigger tags_root_guard after insert or update on tags
deferrable initially deferred for each row execute function tags_root_guard();

create or replace function group_edges_guard() returns trigger language plpgsql as $$
BEGIN
  IF NEW.source_node = NEW.target_node OR EXISTS (
    WITH RECURSIVE above AS (
      SELECT NEW.target_node AS id
      UNION
      SELECT e.target_node FROM above AS a INNER JOIN group_edges AS e ON e.source_node = a.id
    )
    SELECT 1 FROM above WHERE id = NEW.source_node
  ) THEN
    RAISE check_violation USING MESSAGE = format(
      'group edge %s to %s would make the group graph cyclic', NEW.source_node, NEW.target_node
    );
  END IF;
  IF EXISTS (
    SELECT 1 FROM group_edges AS e
    INNER JOIN groups AS sibling ON sibling.id = e.source_node
    INNER JOIN groups AS finer ON finer.id = NEW.source_node
    WHERE e.target_node = NEW.target_node AND e.source_node <> NEW.source_node
      AND (sibling.name = finer.name OR sibling.slug = finer.slug)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'group %s has a sibling with the same name or slug under %s', NEW.source_node, NEW.target_node
    );
  END IF;
  RETURN NEW;
END $$;

create trigger group_edges_guard before insert or update on group_edges
for each row execute function group_edges_guard();

alter table metric_expressions add "path" text not null;

drop index enumerrans.metric_expressions_natural_key;

create unique index metric_expressions_natural_key on metric_expressions ("path");
