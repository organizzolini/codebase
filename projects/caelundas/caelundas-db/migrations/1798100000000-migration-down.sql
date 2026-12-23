set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger if exists mark_analytical_change on caelundas.calendar_events;

drop trigger if exists mark_analytical_change on caelundas.calendar_event_tags;

drop trigger if exists mark_analytical_change on caelundas.tags;

drop trigger if exists mark_analytical_change on caelundas.tag_edges;

drop table if exists caelundas_analytical.ingest_changes;

drop view if exists caelundas_analytical.calendar_event_tags_source, caelundas_analytical.tag_trees_source;

drop table if exists caelundas_analytical.calendar_event_tags;

drop table if exists caelundas_analytical.calendar_events;

drop table if exists caelundas_analytical.tag_edges;

drop table if exists caelundas_analytical.tag_trees;

drop table if exists caelundas_analytical.tags;
