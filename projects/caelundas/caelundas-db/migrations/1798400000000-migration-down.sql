set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table caelundas_analytical.tags drop column section;

alter table tags drop column section;
