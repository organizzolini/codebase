set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on table enumerrans.aliquot_edges is null;

comment on table enumerrans.divisor_edges is null;

comment on table enumerrans.measures is null;

comment on table enumerrans.metric_expressions is null;

comment on table enumerrans.metrics is null;

comment on table enumerrans.number_tags is null;

comment on table enumerrans.numbers is null;

comment on table enumerrans.oeis_sequences is null;

comment on table enumerrans.tag_oeis_sequences is null;

comment on table enumerrans.tags is null;

alter table enumerrans.tags drop constraint "tags_natural_key";

create unique index tags_natural_key on enumerrans.tags (slug);

alter table enumerrans.measures drop constraint "measures_natural_key";

create unique index measures_natural_key on enumerrans.measures (slug);

alter table enumerrans.metrics drop constraint "metrics_natural_key";

create unique index metrics_natural_key on enumerrans.metrics (slug);

alter table enumerrans.metric_expressions drop constraint "metric_expressions_natural_key";

create unique index metric_expressions_natural_key on enumerrans.metric_expressions ("path");
