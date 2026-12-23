set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger if exists mark_analytical_change on enumerrans.numbers;

drop trigger if exists mark_analytical_change on enumerrans.number_tags;

drop trigger if exists mark_analytical_change on enumerrans.tags;

drop trigger if exists mark_analytical_change on enumerrans.tag_edges;

drop table if exists enumerrans_analytical.ingest_changes;

drop table if exists enumerrans_analytical.numbers;

drop view if exists enumerrans_analytical.numbers_source;

delete from enumerrans.typeorm_metadata
where "type" = $1 and "name" = $2 and "schema" = $3;

drop view tag_trees;

alter table tags drop column is_disabled;

drop table number_tags;
