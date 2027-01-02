{#-
  Rollups for any Entity-Attribute-Value data, which answer every combination of facets.

  Entities holding exactly the same values cannot be told apart by any facet, so they
  are added up together, once for each set of values and period. A filter or a grouping,
  whatever it combines, then picks sets rather than entities.

  A project supplies two models and its measures:
    entities: entity_id, period (null where there is no time), and the measured columns
    links: entity_id, value_id
    measures: a list of name, aggregate (count, sum, min or max) and expression

  Only these add up across sets. A median, a distinct count or the time
  covered by overlapping entities must still read the entities.
-#}

{#-
  Each entity with the id of its set of values: the same values, the same id.

  The id adds up 120 bits of each value's hash, in any order. Listing an entity's values
  in order instead runs out of memory, since DuckDB cannot spill such a list.
-#}
{% macro facet_entity_sets(entities, links) %}
    select
        entities.entity_id,
        md5(concat(sum(links.first_bits), ' ', sum(links.last_bits))) as set_id
    from {{ entities }} as entities
    left join (
        select
            entity_id,
            cast(concat('0x', substr(md5(cast(value_id as text)), 1, 15)) as bigint) as first_bits,
            cast(concat('0x', substr(md5(cast(value_id as text)), 16, 15)) as bigint) as last_bits
        from {{ links }}
    ) as links on entities.entity_id = links.entity_id
    group by entities.entity_id
{% endmacro %}

{#- One row for each value of each set. -#}
{% macro facet_sets(entity_sets, links) %}
    select distinct
        sets.set_id,
        links.value_id
    from {{ entity_sets }} as sets
    inner join {{ links }} as links on sets.entity_id = links.entity_id
{% endmacro %}

{#- One row for each set and period, with every measure. -#}
{% macro facet_measures(entity_sets, entities, measures) %}
    select
        sets.set_id,
        entities.period
        {%- for measure in measures %},
        {{ measure.aggregate }}({{ measure.expression }}) as {{ measure.name }}
        {%- endfor %}
    from {{ entity_sets }} as sets
    inner join {{ entities }} as entities on sets.entity_id = entities.entity_id
    group by sets.set_id, entities.period
{% endmacro %}

{#-
  A test: counts every pair of values in every period from the entities and from the
  sets. Any row is a pair the two count differently. A value paired with itself is its
  own count.
-#}
{% macro facet_sets_differ(entities, links, sets, measures, count) %}
    with from_entities as (
        select entities.period, one.value_id as one_id, two.value_id as two_id, cast(count(*) as bigint) as entities
        from {{ entities }} as entities
        inner join {{ links }} as one on entities.entity_id = one.entity_id
        inner join {{ links }} as two on entities.entity_id = two.entity_id and one.value_id <= two.value_id
        group by entities.period, one.value_id, two.value_id
    ),

    from_sets as (
        select measures.period, one.value_id as one_id, two.value_id as two_id, cast(sum(measures.{{ count }}) as bigint) as entities
        from {{ measures }} as measures
        inner join {{ sets }} as one on measures.set_id = one.set_id
        inner join {{ sets }} as two on measures.set_id = two.set_id and one.value_id <= two.value_id
        group by measures.period, one.value_id, two.value_id
    )

    (select * from from_entities except select * from from_sets)
    union all
    (select * from from_sets except select * from from_entities)
{% endmacro %}
