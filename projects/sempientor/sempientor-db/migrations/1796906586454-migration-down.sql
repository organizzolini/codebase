set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table review_decisions drop constraint "FK_791c94a07f7ea8788e1aaa2bfd2";

comment on table review_decisions is null;

drop table review_decisions;

drop type sempientor.review_decision;
