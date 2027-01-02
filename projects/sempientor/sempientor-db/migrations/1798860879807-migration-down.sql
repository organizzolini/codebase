set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table semantic_gaps drop column form;
