-- The events, as the shared rollups read any entity: by the month each one starts in.
select
    id as entity_id,
    cast(date_trunc('month', start_local_day) as date) as period,
    "start",
    cast("start" = "end" as integer) as is_perfective,
    case
        when "end" < timestamptz '2200-01-01' then extract(epoch from "end" - "start") / 60
    end as minutes
from {{ source('analytical', 'calendar_events') }}
where "start" > timestamptz '1800-01-01'
