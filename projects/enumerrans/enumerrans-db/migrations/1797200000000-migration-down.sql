set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index enumerrans.metric_expressions_natural_key;

alter table metric_expressions drop column "path";

create unique index metric_expressions_natural_key on metric_expressions (id);
