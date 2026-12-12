set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table filters add "period" date;

update filters set "period" = "date";

drop index filters_key;

alter table filters drop column "date";

create unique index filters_key on filters (
    group_id, "period", tag_id, event_name, slug
) nulls not distinct;

alter table measures drop constraint measures_aggregate;

alter table measures drop column predicate;

alter table measures drop column "expression";

alter table measures drop column "aggregate";

update dimension_edges set source_node = target_node, target_node = source_node;

drop index dimension_edges_source_node;

alter table dimensions drop column rank;

alter table "groups" drop column rank;

alter table measures drop column rank;

alter table metrics drop column rank;
