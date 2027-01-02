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
        ref("stg_entities"),
        ["event_name", "ended_at", "start_day", "end_day", "minutes"],
        ref("stg_links"),
        ref("stg_attribute_values"),
        var("facets"),
    )
}}
