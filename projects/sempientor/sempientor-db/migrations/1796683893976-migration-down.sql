set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on table ingestion_checkpoints is null;

drop table ingestion_checkpoints;
