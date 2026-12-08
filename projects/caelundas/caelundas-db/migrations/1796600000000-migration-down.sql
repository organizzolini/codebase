set local lock_timeout = '10s';

set local statement_timeout = '5min';

create unique index tags_id_key on tags (id);

drop index tags_natural_key;

alter index tags_id_key rename to tags_natural_key;

alter table tags drop column "key";
