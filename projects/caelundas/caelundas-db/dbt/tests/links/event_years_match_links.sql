{{
    facets_differ(
        ref("staged_entities"),
        ref("staged_links"),
        ref("staged_attribute_values"),
        ref("event_years"),
        facets_in("event_years", var("facets")),
        "events",
    )
}}
