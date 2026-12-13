set local lock_timeout = '10s';

set local statement_timeout = '5min';

delete from metric_expressions;

alter table metric_expressions add column "path" text not null;

drop index enumerunt.metric_expressions_natural_key;

create unique index metric_expressions_natural_key on metric_expressions ("path");
