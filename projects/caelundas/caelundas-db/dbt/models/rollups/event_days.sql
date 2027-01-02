{{ config(meta={"sort_by": ["start_day", "end_day"]}) }}

{% set keys = {
    "start_day": "start_day",
    "end_day": "end_day",
} %}
{{
    facet_rollup(
        ref("event_facets"), keys, facets_in("event_days", var("facets")), event_measures()
    )
}}
