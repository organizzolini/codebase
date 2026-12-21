set local lock_timeout = '10s';

set local statement_timeout = '5min';

update tags set "key" = replace("key", '_', '/');
