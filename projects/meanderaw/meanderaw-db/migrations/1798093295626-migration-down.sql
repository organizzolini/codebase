set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger if exists mark_analytical_change on meanderaw.meanders;

drop trigger if exists mark_analytical_change on meanderaw.meander_tags;

drop trigger if exists mark_analytical_change on meanderaw.tags;

drop trigger if exists mark_analytical_change on meanderaw.tag_edges;

drop trigger if exists mark_analytical_change on meanderaw.tag_trees;

drop trigger if exists mark_analytical_change on meanderaw."views";

drop table if exists meanderaw_analytical.ingest_changes;

drop table if exists meanderaw_analytical.meanders;

drop table if exists meanderaw_analytical.meander_tags;

drop table if exists meanderaw_analytical.tags;

drop table if exists meanderaw_analytical.tag_edges;

drop table if exists meanderaw_analytical.tag_trees;

drop table if exists meanderaw_analytical."views";

call ducklake.set_option('parquet_version', 1);

call ducklake.set_option('parquet_compression', 'snappy');

alter table meanderaw.meanders drop column number;

drop table meanderaw."views";

drop table meanderaw.meander_tags;

drop table meanderaw.tag_trees;

drop table meanderaw.tag_edges;

drop table meanderaw.tags;
