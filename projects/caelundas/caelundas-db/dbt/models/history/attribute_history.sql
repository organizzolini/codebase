{{ config(meta={'append': true, 'sort_by': ['attribute_id', 'recorded_at']}) }}

-- What each attribute's totals were whenever a run found them changed. The other
-- tables only know the present, so this is appended to and never rebuilt.
with totals as (
    select
        attribute_id,
        cast(sum(events) as bigint) as events,
        sum(active_days) as active_days
    from {{ ref('attribute_months') }}
    group by attribute_id
)

{% if load_relation(this) is not none %}
, ranked as (
    select
        *,
        row_number() over (partition by attribute_id order by recorded_at desc) as recency
    from {{ this }}
)

select
    now() as recorded_at,
    coalesce(totals.attribute_id, latest.attribute_id) as attribute_id,
    coalesce(totals.events, 0) as events,
    cast(coalesce(totals.active_days, 0) as bigint) as active_days
from totals
full outer join (select * from ranked where recency = 1) as latest
    on totals.attribute_id = latest.attribute_id
where coalesce(totals.events, 0) <> coalesce(latest.events, -1)
    or coalesce(totals.active_days, 0) <> coalesce(latest.active_days, -1)
{% else %}
select
    now() as recorded_at,
    attribute_id,
    events,
    cast(active_days as bigint) as active_days
from totals
{% endif %}
