{{
    measures_differ(
        ref("staged_entities"),
        ref("event_months"),
        {
            "start_month": "cast(date_trunc('month', start_day) as date)",
            "end_month": "cast(date_trunc('month', end_day) as date)",
        },
        event_measures(),
    )
}}
