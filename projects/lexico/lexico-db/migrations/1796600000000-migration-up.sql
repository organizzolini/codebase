set local lock_timeout = '10s';

set local statement_timeout = '5min';

delete from translations
where id in (select id from (select
    id,
    row_number() over (partition by lexeme_id, "data" order by created_at, id) as "position"
from translations) as ranked
where "position" > 1);

alter index translations_natural_key rename to translations_id_key;

create unique index translations_natural_key on translations (lexeme_id, "data") nulls not distinct;

drop index translations_id_key;
