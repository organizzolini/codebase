set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table semantic_cells drop constraint "FK_f3cfd55e547421e58e73ff87304";

comment on table semantic_cells is null;

drop table semantic_cells;
