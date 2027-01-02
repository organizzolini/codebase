{{
    facets_differ(
        ref("stg_entities"),
        ref("stg_links"),
        ref("stg_attribute_values"),
        ref("event_days"),
        facets_in("event_days", var("facets")),
        "events",
    )
}}
