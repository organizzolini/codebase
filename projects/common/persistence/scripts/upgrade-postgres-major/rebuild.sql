-- Runs what `prepare.sql` recorded. Each statement removes its own record as it
-- commits, so a run that failed can start again where it stopped.
set client_min_messages = warning;
select format('begin; set local role %I; %s; reset role; delete from major_upgrade.statements where position = %s; commit', role, statement, position)
from major_upgrade.statements order by position \gexec
drop schema major_upgrade cascade;
