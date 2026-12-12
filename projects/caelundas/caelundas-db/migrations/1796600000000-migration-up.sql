set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table tags add "key" text not null default '';

set constraints tags_root_guard immediate;

with recursive walk (id, "key", "depth") as (
    select
        t.id,
        t.slug,
        1
    from tags as t
    where
        not exists (
            select 1 from tag_edges as e
            where e.target_node = t.id
        )
    union all
    select
        c.id,
        w."key" || '/' || c.slug,
        w."depth" + 1
    from walk as w inner join tag_edges as e on w.id = e.source_node inner join tags as c on e.target_node = c.id
)

update tags set "key" = shortest."key"
from (select distinct on (id)
    id,
    "key"
from walk
order by id, "depth", "key" collate "C") as shortest
where tags.id = shortest.id;

alter table tags alter column "key" drop default;

alter index tags_natural_key rename to tags_id_key;

create unique index tags_natural_key on tags ("key");

drop index tags_id_key;
