{{ config(meta={'sort_by': ['value_id', 'set_id']}) }}

{{ facet_sets(ref('facet_entity_sets'), ref('stg_links')) }}
