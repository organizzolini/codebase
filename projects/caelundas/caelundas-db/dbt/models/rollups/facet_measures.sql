{{ config(meta={'sort_by': ['period', 'set_id']}) }}

{{ facet_measures(ref('facet_entity_sets'), ref('stg_entities'), [
    {'name': 'events', 'aggregate': 'count', 'expression': '*'},
    {'name': 'perfective_events', 'aggregate': 'sum', 'expression': 'is_perfective'},
    {'name': 'minutes', 'aggregate': 'sum', 'expression': 'minutes'},
    {'name': 'first_start', 'aggregate': 'min', 'expression': '"start"'},
    {'name': 'last_start', 'aggregate': 'max', 'expression': '"start"'},
]) }}
