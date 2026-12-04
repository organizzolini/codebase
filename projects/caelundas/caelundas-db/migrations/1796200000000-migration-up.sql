set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table dimensions add rank smallint not null default '0';

alter table "groups" add rank smallint not null default '0';

alter table measures add rank smallint not null default '0';

alter table metrics add rank smallint not null default '0';

create index dimension_edges_source_node on dimension_edges (source_node);

update dimension_edges set source_node = target_node, target_node = source_node;
