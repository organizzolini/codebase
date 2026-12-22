set local lock_timeout = '10s';

set local statement_timeout = '5min';

-- The three functions stay until squawk allows dropping them.
drop materialized view calendar_event_tag_sets;

drop table calendar_event_facts;

drop table filters;

drop table group_dimensions;

drop table dimension_edges;

drop table "groups";

drop table dimensions;
