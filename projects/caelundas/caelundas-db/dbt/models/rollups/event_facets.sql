{#- Catches the copies up first, so a run started by an ingestion sees its rows. -#}
{{
    config(
        meta={
            "batches": start_years(),
            "sort_by": ["start_day", "end_day"],
        },
        pre_hook="{{ ingest_analytical_data() }}",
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
