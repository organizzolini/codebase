{{
    facets_differ(
        ref("stg_entities"),
        ref("stg_links"),
        ref("stg_attribute_values"),
        ref("event_months"),
        facets_in("event_months", var("facets")),
        "events",
    )
}}
