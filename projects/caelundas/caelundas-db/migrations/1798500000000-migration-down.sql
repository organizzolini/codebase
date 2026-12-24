set local lock_timeout = '10min';

set local statement_timeout = '15min';

select pg_advisory_xact_lock(hashtext('caelundas_analytical'));

set local lock_timeout = '45s';

alter table caelundas_analytical.tags drop column section;

alter table tags drop column section;
