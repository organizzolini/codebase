{{
    facets_differ(
        ref("staged_entities"),
        ref("staged_links"),
        ref("staged_attribute_values"),
        ref("event_days"),
        facets_in("event_days", var("facets")),
        "events",
    )
}}
