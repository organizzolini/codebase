-- The events, as the shared rollups read any entity.
select
    id as entity_id,
    "start" as batched_at,
    name as event_name,
    "end" as ended_at,
    start_local_day as start_day,
    end_local_day as end_day,
    case
        when "start" > timestamptz '1800-01-01' and "end" < timestamptz '2200-01-01'
        then cast(floor(extract(epoch from "end" - "start") / 60) as bigint)
    end as minutes
from {{ source("analytical", "calendar_events") }}
