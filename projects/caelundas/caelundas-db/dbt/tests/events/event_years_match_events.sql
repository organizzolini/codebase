{{
    measures_differ(
        ref("staged_entities"),
        ref("event_years"),
        {
            "start_year": "cast(date_trunc('year', start_day) as date)",
            "end_year": "cast(date_trunc('year', end_day) as date)",
        },
        event_measures(),
    )
}}
