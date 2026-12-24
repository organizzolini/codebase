set local lock_timeout = '10s';

set local statement_timeout = '5min';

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

create table group_oeis_sequences (
    group_id uuid not null,
    oeis_sequence_id text not null,
    constraint "PK_8505b579a183c575088ba67ac56" primary key (group_id, oeis_sequence_id)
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

alter table filters add constraint "FK_c2d12bbd0b40be55bb870aa49e4" foreign key (group_id) references "groups" (
    id
) on delete cascade on update no action;

alter table filters add constraint "FK_28625f33a212f5719317e3e1c46" foreign key (tag_id) references tags (
    id
) on delete cascade on update no action;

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
