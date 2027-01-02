{{ config(meta={'partition_by': ['year("day")'], 'sort_by': ['attribute_id', '"day"']}) }}

select
    events."day",
    links.attribute_id,
    count(*) as events,
    count(*) filter (where events.is_perfective) as perfective_events,
    cast(coalesce(sum(events.minutes), 0) as double precision) as minutes,
    min(events."start") as first_start,
    max(events."start") as last_start
from {{ ref('stg_events') }} as events
inner join {{ ref('stg_event_attributes') }} as links
    on events.event_id = links.event_id and events."start" = links."start"
group by events."day", links.attribute_id
