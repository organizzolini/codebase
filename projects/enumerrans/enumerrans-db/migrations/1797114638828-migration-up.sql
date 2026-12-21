set local lock_timeout = '10s';

set local statement_timeout = '5min';

create extension if not exists roaringbitmap schema enumerrans;
