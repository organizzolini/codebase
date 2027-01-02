{{ config(meta={"sort_by": ["start_year", "end_year"]}) }}

{% set keys = {
    "start_year": "cast(date_trunc('year', start_day) as date)",
    "end_year": "cast(date_trunc('year', end_day) as date)",
} %}
{{
    facet_rollup(
        ref("event_facets"), keys, facets_in("event_years", var("facets")), event_measures()
    )
}}
