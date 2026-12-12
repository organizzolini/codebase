set local lock_timeout = '10s';

set local statement_timeout = '5min';

create unique index translations_id_key on translations (id);

drop index translations_natural_key;

alter index translations_id_key rename to translations_natural_key;
