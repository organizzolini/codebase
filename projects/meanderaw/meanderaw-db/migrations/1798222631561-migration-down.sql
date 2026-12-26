set local lock_timeout = '10s';

set local statement_timeout = '5min';

create temporary table filed_turnings on commit drop as
select
    turning.id,
    turning.slug || '-count' as slug,
    turning.note,
    field.section,
    root.id as root_id,
    row_number() over (order by field.rank, turning.rank) as rank,
    regexp_replace(field."name", ' ([^ ]+)$', ' ' || turning."name" || ' \1 Count') as "name",
    case
        when
            exists (
                select from meanderaw.meander_attributes as link
                where link.attribute_id = turning.id
            )
            then uuidv7()
        else turning.id
    end as field_id
from meanderaw.attributes as turning
inner join meanderaw.attributes as field on turning.parent_id = field.id
inner join meanderaw.attributes as root on field.parent_id = root.id
where root.slug = 'letters' and field.value_type = 'category';

insert into
    meanderaw.attributes
    (id, slug, "name", note, rank, parent_id, section, value_type, is_groupable, is_sortable)
select
    field_id,
    slug,
    "name",
    note,
    rank,
    root_id,
    section,
    'number' as value_type,
    TRUE as is_groupable,
    TRUE as is_sortable
from filed_turnings
where field_id <> id;

update meanderaw.attributes as moved
set
    slug = filed.slug || '-1', "name" = '1', note = NULL, rank = 0, parent_id = filed.field_id,
    "value" = 1
from filed_turnings as filed
where moved.id = filed.id and filed.field_id <> filed.id;

update meanderaw.attributes as moved
set
    slug = filed.slug, "name" = filed."name", rank = filed.rank, parent_id = filed.root_id,
    section = filed.section, value_type = 'number', is_groupable = TRUE, is_sortable = TRUE
from filed_turnings as filed
where moved.id = filed.id and filed.field_id = filed.id;

delete from meanderaw.attributes
where value_type = 'category' and parent_id = (
    select id from meanderaw.attributes
    where slug = 'letters'
);

update meanderaw.attributes
set note = 'How many times each letter of several scripts is drawn in a meander.'
where slug = 'letters';
