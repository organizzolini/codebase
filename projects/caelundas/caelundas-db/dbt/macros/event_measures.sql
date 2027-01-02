{#- What the rollups add up for their events: each aggregate, and what adds up its results. -#}
{% macro event_measures() %}
    {{
        return(
            {
                "events": ["count(*)", "sum"],
                "minutes": ["sum(minutes)", "sum"],
                "longest_minutes": ["max(minutes)", "max"],
                "first_start": ["min(batched_at)", "min"],
                "last_start": ["max(batched_at)", "max"],
            }
        )
    }}
{% endmacro %}
