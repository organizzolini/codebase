set local lock_timeout = '10s';

set local statement_timeout = '5min';

create temporary table flat_tags on commit drop as
select tag.id
from tags as tag
where exists (
    select 1 from tags as field
    where field."key" = 'event-type'
);

do $$ BEGIN
  IF EXISTS (SELECT 1 FROM "calendar_event_tags" WHERE "tag_id" IN (SELECT "id" FROM "flat_tags")) THEN
    RAISE EXCEPTION 'Migration1798400000000 is one-way: restore the tag tables from a backup';
  END IF;
END $$;

delete from tags
where id in (select id from flat_tags);

refresh materialized view tag_trees;
