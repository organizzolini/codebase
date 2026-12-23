set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger if exists mark_analytical_change on lexico.inflections;

drop trigger if exists mark_analytical_change on lexico.lexemes;

drop table if exists lexico_analytical.ingest_changes;

drop table if exists lexico_analytical.inflections;

drop table if exists lexico_analytical.lexemes;
