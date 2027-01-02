{{ config(meta={"sort_by": ["start_month", "end_month"]}) }}

{% set keys = {
    "start_month": "cast(date_trunc('month', start_day) as date)",
    "end_month": "cast(date_trunc('month', end_day) as date)",
} %}
{{
    facet_rollup(
        ref("event_facets"), keys, facets_in("event_months", var("facets")), event_measures()
    )
}}
