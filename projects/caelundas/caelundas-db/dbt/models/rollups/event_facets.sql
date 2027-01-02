{{
    config(
        meta={
            "batches": start_years(),
            "sort_by": ["start_day", "end_day"],
        },
    )
}}

{{
    facet_entities(
        ref("staged_entities"),
        ["event_name", "ended_at", "start_day", "end_day", "minutes"],
        ref("staged_links"),
        ref("staged_attribute_values"),
        var("facets"),
    )
}}
