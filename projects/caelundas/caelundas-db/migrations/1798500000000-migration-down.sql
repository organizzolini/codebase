set local lock_timeout = '10s';

set local statement_timeout = '5min';

create temporary table flat_tags on commit drop as
select id
from tags
where section is not NULL
union
select edge.target_node
from tag_edges as edge
inner join tags as field on edge.source_node = field.id
where field.section is not NULL;

do $$ BEGIN
  IF EXISTS (SELECT 1 FROM "calendar_event_tags" WHERE "tag_id" IN (SELECT "id" FROM "flat_tags")) THEN
    RAISE EXCEPTION 'Migration1798500000000 is one-way: restore the tag tables from a backup';
  END IF;
END $$;

delete from tags
where id in (select id from flat_tags);

refresh materialized view tag_trees;
