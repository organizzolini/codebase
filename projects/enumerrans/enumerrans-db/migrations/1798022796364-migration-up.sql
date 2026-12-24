set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop table if exists enumerrans.filters;

drop table if exists enumerrans.group_oeis_sequences;

drop table if exists enumerrans.group_edges;

drop table if exists enumerrans."groups";

drop function if exists enumerrans.group_edges_guard();
