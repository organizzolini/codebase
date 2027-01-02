select
    calendar_event_id as entity_id,
    attribute_id as value_id
from {{ source('analytical', 'calendar_event_attributes') }}
where "start" > timestamptz '1800-01-01'
