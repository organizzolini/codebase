set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index tags_natural_key;

drop index metric_expressions_natural_key;

alter index metrics_natural_key rename to metrics_slug;

alter index measures_natural_key rename to measures_slug;

alter index groups_natural_key rename to groups_slug;

alter index filters_natural_key rename to filters_key;

alter index dimensions_natural_key rename to dimensions_slug;
