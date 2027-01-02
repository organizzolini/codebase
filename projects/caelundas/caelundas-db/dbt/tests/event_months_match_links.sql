{{
    facets_differ(
        ref("staged_entities"),
        ref("staged_links"),
        ref("staged_attribute_values"),
        ref("event_months"),
        facets_in("event_months", var("facets")),
        "events",
    )
}}
