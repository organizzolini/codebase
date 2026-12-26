set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table meanderaw.attributes drop constraint "attributes_value_type";

update meanderaw.attributes as moved
set parent_id = NULL, rank = place.rank, section = place.section
from (
    select
        child.id,
        row_number() over (order by root.rank, child.rank, child.slug) as rank,
        case
            when root.slug = 'size' then 'Size'
            when root.slug = 'letters' then child.section
            when child.slug = 'pattern' then 'Patterns'
            when child.slug = 'comparison' then 'Comparisons'
            when child.slug = 'trait' then 'Traits'
            else 'Measures'
        end as section
    from meanderaw.attributes as child
    inner join meanderaw.attributes as root on child.parent_id = root.id
    where child.value_type is not NULL
) as place
where moved.id = place.id;

delete from meanderaw.attributes
where parent_id is NULL and slug in (
    'size', 'drawn-lines', 'corners-and-turns', 'junctions-and-ends', 'pieces', 'repeating', 'patterns', 'letters'
);

alter table meanderaw.attributes drop column default_value, drop column value_type;

alter table meanderaw_analytical.attributes drop column default_value;

alter table meanderaw_analytical.attributes drop column value_type;
