-- One row per event and attribute it carries, directly or through a descendant.
-- Distinct, since an event under two children of an attribute counts once for it.
select distinct
    link.calendar_event_id as event_id,
    link."start",
    tree.ancestor_id as attribute_id
from {{ source('analytical', 'calendar_event_attributes') }} as link
inner join {{ source('analytical', 'attribute_trees') }} as tree on link.attribute_id = tree.descendant_id
