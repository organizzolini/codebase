set local lock_timeout = '10s';

set local statement_timeout = '5min';

set constraints all immediate;

set constraints all deferred;

alter table tags add section text;

alter table caelundas_analytical.tags add section text;
