{{ config(meta={'sort_by': ['attribute_id', '"month"']}) }}

-- Every measure adds up across days, so this never reads an event.
select
    cast(date_trunc('month', "day") as date) as "month",
    attribute_id,
    cast(sum(events) as bigint) as events,
    cast(sum(perfective_events) as bigint) as perfective_events,
    sum(minutes) as minutes,
    count(*) as active_days,
    min(first_start) as first_start,
    max(last_start) as last_start
from {{ ref('attribute_days') }}
group by 1, 2
