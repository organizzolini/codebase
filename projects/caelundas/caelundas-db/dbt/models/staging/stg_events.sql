-- One row per event with a known start, on the local day it starts.
select
    id as event_id,
    "start",
    start_local_day as "day",
    "start" = "end" as is_perfective,
    case
        when "end" < timestamptz '2200-01-01' then extract(epoch from "end" - "start") / 60
    end as minutes
from {{ source('analytical', 'calendar_events') }}
where "start" > timestamptz '1800-01-01'
