{{
    measures_differ(
        ref("staged_entities"),
        ref("event_days"),
        {"start_day": "start_day", "end_day": "end_day"},
        event_measures(),
    )
}}
