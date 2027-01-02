{{ config(meta={"sort_by": ["start_day", "end_day"]}) }}

{% set keys = {"start_day": "start_day", "end_day": "end_day"} %}
{% set measures = {
    "events": "count(*)",
    "minutes": "sum(minutes)",
    "longest_minutes": "max(minutes)",
    "first_start": "min(batched_at)",
    "last_start": "max(batched_at)",
} %}
{{
    facet_rollup(
        ref("event_facets"), keys, facets_in("event_days_no_body", var("facets")), measures
    )
}}
