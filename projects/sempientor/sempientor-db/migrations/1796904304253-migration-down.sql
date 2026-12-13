set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table coinages drop constraint "FK_44e8f3e1024160792fe327c5d3f";

comment on table coinages is null;

drop table coinages;
