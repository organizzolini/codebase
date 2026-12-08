set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter index dimensions_slug rename to dimensions_natural_key;

alter index filters_key rename to filters_natural_key;

alter index groups_slug rename to groups_natural_key;

alter index measures_slug rename to measures_natural_key;

alter index metrics_slug rename to metrics_natural_key;

create unique index metric_expressions_natural_key on metric_expressions (id);

create unique index tags_natural_key on tags (id);
