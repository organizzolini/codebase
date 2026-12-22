import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Drops the metrics facts, their catalog, the tag sets view and the three functions.
 */
export class Migration1798000000000 implements MigrationInterface {
  name = "Migration1798000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`set local lock_timeout = '10s'`);
    await queryRunner.query(`set local statement_timeout = '5min'`);
    await queryRunner.query(
      `drop function window_events(timestamptz, timestamptz)`,
    );
    await queryRunner.query(`drop function expand_keys(text[])`);
    await queryRunner.query(`drop function expand_tags(uuid[])`);
    await queryRunner.query(`drop materialized view calendar_event_tag_sets`);
    await queryRunner.query(`drop table calendar_event_facts`);
    await queryRunner.query(`drop table filters`);
    await queryRunner.query(`drop table group_dimensions`);
    await queryRunner.query(`drop table dimension_edges`);
    await queryRunner.query(`drop table "groups"`);
    await queryRunner.query(`drop table dimensions`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`set local lock_timeout = '10s'`);
    await queryRunner.query(`set local statement_timeout = '5min'`);
    await queryRunner.query(
      `create table dimensions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(), created_by uuid,
    updated_at timestamp with time zone not null default now(), updated_by uuid, icon text not null,
    "name" text not null, note text not null, slug text not null, rank smallint not null default 0,
    constraint "PK_79693265d800ad0830d1ddddb41" primary key (id)
);
comment on column dimensions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column dimensions.created_at is 'Timestamp when the record was created';
comment on column dimensions.created_by is 'Identifier of the user or process that created the record';
comment on column dimensions.updated_at is 'Timestamp when the record was last updated';
comment on column dimensions.updated_by is 'Identifier of the user or process that last updated the record';
create unique index dimensions_natural_key on dimensions (slug)`,
    );
    await queryRunner.query(
      `create table "groups" (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(), created_by uuid,
    updated_at timestamp with time zone not null default now(), updated_by uuid, icon text not null,
    "name" text not null, note text not null, slug text not null, rank smallint not null default 0,
    constraint "PK_659d1483316afb28afd3a90646e" primary key (id)
);
comment on column "groups".id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column "groups".created_at is 'Timestamp when the record was created';
comment on column "groups".created_by is 'Identifier of the user or process that created the record';
comment on column "groups".updated_at is 'Timestamp when the record was last updated';
comment on column "groups".updated_by is 'Identifier of the user or process that last updated the record';
create unique index groups_natural_key on "groups" (slug)`,
    );
    await queryRunner.query(
      `create table dimension_edges (
    source_node uuid not null, target_node uuid not null,
    constraint "PK_bd7e34426c28d43358106079918" primary key (source_node, target_node)
);
create index dimension_edges_source_node on dimension_edges (source_node);
create index dimension_edges_target_node on dimension_edges (target_node);
alter table dimension_edges add constraint "FK_2b1885a778ae03ebef163bd6b52" foreign key (source_node)
references dimensions (id) on delete cascade on update no action; alter table dimension_edges add constraint
"FK_fe1fefe391a02371a9fadf7fd71" foreign key (target_node) references dimensions (id) on delete cascade on
update no action`,
    );
    await queryRunner.query(
      `create table group_dimensions (
    dimension_id uuid not null, group_id uuid not null,
    constraint "PK_5bd4e27fc7003ac82ae305f10ee" primary key (dimension_id, group_id)
);
create index group_dimensions_group_id_dimension_id on group_dimensions (group_id, dimension_id);
alter table group_dimensions add constraint "FK_66b36374e5fb47d7b36595e61de" foreign key (dimension_id)
references dimensions (id) on delete cascade on update no action; alter table group_dimensions add constraint
"FK_9dc7962e1301aad95b372b90ba2" foreign key (group_id) references "groups" (id) on delete cascade on update no
action`,
    );
    await queryRunner.query(
      `create table filters (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(), created_by uuid,
    updated_at timestamp with time zone not null default now(), updated_by uuid, event_name text,
    group_id uuid not null, icon text, "name" text, note text, parent_id uuid, slug text, tag_id uuid,
    "date" date, constraint "PK_0a3564db8ce9b0dcb991598944c" primary key (id)
);
comment on column filters.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column filters.created_at is 'Timestamp when the record was created';
comment on column filters.created_by is 'Identifier of the user or process that created the record';
comment on column filters.updated_at is 'Timestamp when the record was last updated';
comment on column filters.updated_by is 'Identifier of the user or process that last updated the record';
create index filters_parent_id on filters (parent_id);
create unique index filters_natural_key on filters (
    group_id, "date", tag_id, event_name,
    slug
) nulls not distinct;
alter table filters add constraint "FK_c2d12bbd0b40be55bb870aa49e4" foreign key (group_id) references
"groups" (id) on delete restrict on update no action; alter table filters add constraint
"FK_d32d15579026cca686fe6855ecb" foreign key (parent_id) references filters (id) on delete cascade on
update no
action; alter table filters add constraint "FK_28625f33a212f5719317e3e1c46" foreign key (tag_id) references
tags (id) on delete cascade on update no action`,
    );
    await queryRunner.query(
      `create table calendar_event_facts (
    filter_id uuid not null, measurement double precision not null,
    measure_id uuid not null, constraint "PK_82a96180f9d2a14e089252ce4ec" primary key (filter_id, measure_id)
);
alter table calendar_event_facts add constraint "FK_c0e6eb1ab34bfe089ef2ee08f48" foreign key (filter_id)
references filters (id) on delete cascade on update no action; alter table calendar_event_facts add
constraint
"FK_ef4d3a90406ecd641a41f001d99" foreign key (measure_id) references measures (id) on delete restrict
on update
no action`,
    );
    // The seeded rows as they stood, the time dimensions' roll-up included.
    await queryRunner.query(`insert into dimensions (id, slug, "name", icon, note, rank) values
    (
        '01a215c3-1000-7000-8000-000000000001', 'name', 'Name', 'type',
        'One distinct event name, so the recurrences of an event aggregate.', 0
    ),
    (
        '01a215c3-1000-7000-8000-000000000002', 'day', 'Day', 'calendar-days',
        'One local day, the date of the events'' start in their own zone.', 0
    ),
    ('01a215c3-1000-7000-8000-000000000003', 'week', 'Week', 'calendar-range', 'One week of local days.', 0),
    ('01a215c3-1000-7000-8000-000000000004', 'month', 'Month', 'calendar', 'One month of local days.', 0),
    ('01a215c3-1000-7000-8000-000000000006', 'year', 'Year', 'calendar-1', 'One year of local days.', 0),
    (
        '01a215c3-1000-7000-8000-000000000007', 'tag', 'Tag', 'tag',
        'One tag of the tag tree, with its descendants; the values are the rows of the tags table.', 0
    )`);
    await queryRunner.query(`insert into "groups" (id, slug, "name", icon, note, rank) values
    ('01a215c3-1002-7000-8000-000000000001', 'name', 'Name', 'type', 'One event name.', 0),
    ('01a215c3-1002-7000-8000-000000000002', 'day', 'Day', 'calendar-days', 'One local day.', 0),
    ('01a215c3-1002-7000-8000-000000000003', 'week', 'Week', 'calendar-range', 'One week.', 0),
    ('01a215c3-1002-7000-8000-000000000004', 'month', 'Month', 'calendar', 'One month.', 0),
    ('01a215c3-1002-7000-8000-000000000006', 'year', 'Year', 'calendar-1', 'One year.', 0),
    ('01a215c3-1002-7000-8000-000000000007', 'tag', 'Tag', 'tag', 'One tag with its descendants.', 0)`);
    await queryRunner.query(`insert into dimension_edges (source_node, target_node) values
    ('01a215c3-1000-7000-8000-000000000003', '01a215c3-1000-7000-8000-000000000002'),
    ('01a215c3-1000-7000-8000-000000000004', '01a215c3-1000-7000-8000-000000000002'),
    ('01a215c3-1000-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000004')`);
    await queryRunner.query(`insert into group_dimensions (group_id, dimension_id) values
    ('01a215c3-1002-7000-8000-000000000001', '01a215c3-1000-7000-8000-000000000001'),
    ('01a215c3-1002-7000-8000-000000000002', '01a215c3-1000-7000-8000-000000000002'),
    ('01a215c3-1002-7000-8000-000000000003', '01a215c3-1000-7000-8000-000000000003'),
    ('01a215c3-1002-7000-8000-000000000004', '01a215c3-1000-7000-8000-000000000004'),
    ('01a215c3-1002-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000006'),
    ('01a215c3-1002-7000-8000-000000000007', '01a215c3-1000-7000-8000-000000000007')`);
    await queryRunner.query(`create materialized view calendar_event_tag_sets as with g as (
    select
        calendar_event_id,
        array_agg(tag_id order by tag_id) as tag_ids
    from calendar_event_tags
    group by calendar_event_id
),

a as (
    select
        et.calendar_event_id,
        array_agg(distinct c.ancestor_id order by c.ancestor_id) as ancestor_tag_ids
    from calendar_event_tags as et
    inner join tag_trees as c on et.tag_id = c.descendant_id and c.ancestor_id <> c.descendant_id
    group by et.calendar_event_id
)

select
    e.id as calendar_event_id,
    coalesce(g.tag_ids, '{}'::uuid[]) as tag_ids,
    coalesce(a.ancestor_tag_ids, '{}'::uuid[]) as ancestor_tag_ids
from calendar_events as e
left join g on e.id = g.calendar_event_id
left join a on e.id = a.calendar_event_id`);
    await queryRunner.query(
      `create unique index calendar_event_tag_sets_calendar_event_id on calendar_event_tag_sets
(calendar_event_id); create index calendar_event_tag_sets_tag_ids on calendar_event_tag_sets using gin
(tag_ids); create index calendar_event_tag_sets_ancestor_tag_ids on calendar_event_tag_sets using gin
(ancestor_tag_ids)`,
    );
    await queryRunner.query(
      `create or replace function expand_keys(keys text[]) returns table (
    key text
) language plpgsql immutable parallel safe rows 2 as
' BEGIN IF cardinality(keys) = 0 THEN key := NULL; RETURN NEXT; ELSE RETURN QUERY SELECT '
'unnest(keys); END IF; END '`,
    );
    await queryRunner.query(
      `create or replace function expand_tags(ids uuid[]) returns table (
    id uuid
) language plpgsql immutable parallel safe rows 6 as $$ BEGIN RETURN QUERY SELECT unnest(ids); END $$`,
    );
    await queryRunner.query(
      `create or replace function window_events(p_start timestamptz, p_end timestamptz) returns table (
    calendar_event_id uuid,
    "name" text,
    note text,
    timezone text,
    "start" timestamptz,
    "end" timestamptz,
    "day" date,
    end_local_day date,
    "hour" smallint,
    duration_minutes integer,
    tag_ids uuid[],
    ancestor_tag_ids uuid[]
) language plpgsql stable parallel safe rows 1500 as
' #variable_conflict use_column BEGIN RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, '
'c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour, floor(extract(epoch '
'from c."end" - c."start") / 60)::integer, s.tag_ids, s.ancestor_tag_ids FROM calendar_events c JOIN '
'calendar_event_tag_sets s ON s.calendar_event_id = c.id WHERE c."start" < p_end AND c."end" >= '
'p_start; END '`,
    );
  }
}
