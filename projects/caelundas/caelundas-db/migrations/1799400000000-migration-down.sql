set local lock_timeout = '10min';

set local statement_timeout = '15min';

select pg_advisory_xact_lock(hashtext('caelundas_analytical'));

set local lock_timeout = '10s';

set constraints all immediate;

set constraints all deferred;

comment on table calendar_events is null;

comment on table calendar_event_attributes is null;

comment on table constellation_boundaries is null;

comment on table constellation_edges is null;

comment on table constellations is null;

comment on table stars is null;

comment on table measures is null;

comment on table metrics is null;

comment on table metric_expressions is null;

comment on table attributes is null;

alter table measures drop constraint "measures_natural_key";

create unique index measures_natural_key on measures (slug);

alter table metrics drop constraint "metrics_natural_key";

create unique index metrics_natural_key on metrics (slug);

alter table metric_expressions drop constraint "metric_expressions_natural_key";

create unique index metric_expressions_natural_key on metric_expressions (id);

alter table attributes drop constraint "attributes_natural_key";

create unique index attributes_natural_key on attributes ("key");
