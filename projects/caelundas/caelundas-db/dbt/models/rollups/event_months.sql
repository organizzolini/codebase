{{ config(meta={"sort_by": ["start_month", "end_month"]}) }}

{% set keys = {
    "start_month": "cast(date_trunc('month', start_day) as date)",
    "end_month": "cast(date_trunc('month', end_day) as date)",
} %}
{% set measures = {
    "events": "count(*)",
    "minutes": "sum(minutes)",
    "longest_minutes": "max(minutes)",
    "first_start": "min(batched_at)",
    "last_start": "max(batched_at)",
} %}
{{ facet_rollup(ref("event_facets"), keys, facets_in("event_months", var("facets")), measures) }}
