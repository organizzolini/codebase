set local lock_timeout = '10s';

set local statement_timeout = '5min';

update dimension_edges set source_node = target_node, target_node = source_node;

drop index dimension_edges_source_node;

alter table dimensions drop column rank;

alter table "groups" drop column rank;

alter table measures drop column rank;

alter table metrics drop column rank;
