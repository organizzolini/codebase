{{ config(meta={"sort_by": ["one_body", "start_month"]}) }}

{{
    facet_members(
        ref("event_months"),
        "body",
        ["start_month", "end_month"],
        facets_in("event_months", var("facets")),
        event_measures(),
    )
}}
