select calendar_event_id as entity_id, "start" as batched_at, attribute_id as value_id
from {{ source("analytical", "calendar_event_attributes") }}
