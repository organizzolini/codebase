{#- Runs the existing copy procedure, which does nothing when no source row changed. -#}
{% macro ingest_analytical_data() %}
    {%- if var("analytical_schema") == "caelundas_analytical" -%}
        call
            caelundas_analytical.ingest_analytical_data(
                'caelundas',
                array[
                    'calendar_events',
                    'calendar_event_attributes',
                    'attributes',
                    'attribute_edges',
                    'attribute_trees'
                ],
                only_if_changed => true
            )
    {%- else -%} select 1
    {%- endif -%}
{% endmacro %}
