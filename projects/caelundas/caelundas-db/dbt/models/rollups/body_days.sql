{{ config(meta={"sort_by": ["one_body", "start_day"]}) }}

{{
    facet_members(
        ref("event_days"),
        "body",
        ["start_day", "end_day"],
        facets_in("event_days", var("facets")),
        event_measures(),
    )
}}
