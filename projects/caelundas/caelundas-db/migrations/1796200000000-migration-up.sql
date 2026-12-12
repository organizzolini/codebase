set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table dimensions add rank smallint not null default '0';

alter table "groups" add rank smallint not null default '0';

alter table measures add rank smallint not null default '0';

alter table metrics add rank smallint not null default '0';

create index dimension_edges_source_node on dimension_edges (source_node);

update dimension_edges set source_node = target_node, target_node = source_node;

alter table measures add "aggregate" text;

alter table measures add "expression" text;

alter table measures add predicate text;

alter table measures add constraint measures_aggregate check ("aggregate" in ('max', 'min', 'sum'));

update measures as m set "aggregate" = v."aggregate", "expression" = v."expression", predicate = v.predicate from (
    values
        ('events', 'sum', '1', null),
        ('perfective-events', 'sum', '1', 'e."start" = e."end"'),
        ('progressive-events', 'sum', '1', 'e."start" < e."end"'),
        ('duration', 'sum', 'floor(extract(epoch from e."end" - e."start") / 60)', null),
        ('first-start', 'min', 'extract(epoch from e."start") * 1000', null),
        ('last-start', 'max', 'extract(epoch from e."start") * 1000', null)
) as v (slug, "aggregate", "expression", predicate)
where m.slug = v.slug;

alter table filters add "date" date;

update filters set "date" = "period";

drop index filters_key;

alter table filters drop column "period";

create unique index filters_key on filters (
    group_id, "date", tag_id, event_name, slug
) nulls not distinct;
