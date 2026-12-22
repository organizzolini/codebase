set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table stars drop column "name";
