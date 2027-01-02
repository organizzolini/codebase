-- Recounts from the Postgres tables. Any row is a day and attribute that differ.
with expected as (
    select
        event.start_local_day as "day",
        tree.ancestor_id as attribute_id,
        count(distinct event.id) as events
    from {{ source('transactional', 'calendar_events') }} as event
    inner join {{ source('transactional', 'calendar_event_attributes') }} as link on event.id = link.calendar_event_id
    inner join {{ source('transactional', 'attribute_trees') }} as tree on link.attribute_id = tree.descendant_id
    where event."start" > timestamptz '1800-01-01'
    group by 1, 2
)

select
    coalesce(expected."day", actual."day") as "day",
    expected.events as expected_events,
    actual.events as actual_events
from expected
full outer join {{ ref('attribute_days') }} as actual
    on expected."day" = actual."day" and expected.attribute_id = actual.attribute_id
where coalesce(expected.events, 0) <> coalesce(actual.events, 0)
