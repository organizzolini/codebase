set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop function window_events(timestamptz, timestamptz);

drop function expand_keys(text[]);

drop function expand_tags(uuid[]);

drop materialized view calendar_event_tag_sets;

drop table calendar_event_facts;

drop table filters;

drop table group_dimensions;

drop table dimension_edges;

drop table "groups";

drop table dimensions;
