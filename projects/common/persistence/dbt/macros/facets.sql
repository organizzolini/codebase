{#-
  Rollups for any Entity-Attribute-Value data, by the attributes a project names.

  A project supplies three models:
    entities: entity_id, batched_at, and its own columns, for example dates and measures
    links: entity_id, batched_at, value_id
    attribute_values: value_id, attribute_name, value_name

  and, in the facets variable, each attribute it rolls up:
    attribute: its name, with _ for - in its column
    multivalued: true where an entity can hold several of its values
    rollups: the added-up tables that keep it, or every one when left out. The table of
      entities those are built from always keeps it.

  batched_at is the instant an entity is batched by, for example its start, which its links
  share.

  An attribute not named there is in no rollup, so a query on it reads the links.
-#}
{#- The facets a rollup keeps. -#}
{% macro facets_in(rollup, facets) %}
    {%- set kept = [] -%}
    {%- for facet in facets if facet.rollups is not defined or rollup in facet.rollups -%}
        {%- do kept.append(facet) -%}
    {%- endfor -%}
    {{ return(kept) }}
{% endmacro %}

{#- The column holding an attribute. -#}
{% macro facet_column(facet) -%} {{ facet.attribute | replace("-", "_") }} {%- endmacro %}

{#-
  One row for each entity, with its value of each facet beside its own columns: a query
  reads a column where it would join the links. A multivalued facet is a sorted array.
  columns: the entities' own columns to keep
-#}
{% macro facet_entities(entities, columns, links, attribute_values, facets) %}
    with
        facets as (
            select
                links.entity_id
                {%- for facet in facets %}
                    ,
                    {% if facet.multivalued -%}
                        array_agg(
                            attribute_values.value_name order by attribute_values.value_name
                        ) filter (where attribute_values.attribute_name = '{{ facet.attribute }}')
                    {%- else -%}
                        max(
                            case
                                when attribute_values.attribute_name = '{{ facet.attribute }}'
                                then attribute_values.value_name
                            end
                        )
                    {%- endif %} as {{ facet_column(facet) }}
                {%- endfor %}
            from {{ links }} as links
            inner join
                {{ attribute_values }} as attribute_values
                on links.value_id = attribute_values.value_id
            where
                {{ in_batch("links.batched_at") }}
                and attribute_values.attribute_name in (
                    {%- for facet in facets %}
                        '{{ facet.attribute }}'{{ ', ' if not loop.last }}
                    {% endfor -%}
                )
            group by links.entity_id
        )

    select
        entities.entity_id,
        entities.batched_at
        {%- for column in columns %}, entities.{{ column }} {%- endfor %}
        {%- for facet in facets %}, facets.{{ facet_column(facet) }} {%- endfor %}
    from {{ entities }} as entities
    left join facets on entities.entity_id = facets.entity_id
    where {{ in_batch("entities.batched_at") }}
{% endmacro %}

{#-
  The entities added up: one row for each combination of the keys and facets that occurs.
  keys: a dictionary of column names and expressions, for example a month
  measures: a dictionary of column names and pairs: the aggregate, and the function that
    adds up its results: sum for a count
-#}
{% macro facet_rollup(facet_entities, keys, facets, measures) %}
    select
        {% for name, expression in keys.items() %}
            {{ expression }}{{ ' as ' ~ name if name != expression }},
        {% endfor %}
        {% for facet in facets %} {{ facet_column(facet) }}, {% endfor %}
        {% for name, measure in measures.items() %}
            {{ measure[0] }} as {{ name }}{{ ',' if not loop.last }}
        {% endfor %}
    from {{ facet_entities }}
    group by
        {% for expression in keys.values() %} {{ expression }}, {% endfor %}
        {% for facet in facets %} {{ facet_column(facet) }}{{ ',' if not loop.last }} {% endfor %}
{% endmacro %}

{#-
  A rollup's rows once for each value of a multivalued facet, named one_ and its column.
  Sorted by it, a read of one value skips the rest. A row is repeated, so a read of
  several values, or of none, needs the rollup itself.
-#}
{% macro facet_members(rollup, attribute, keys, facets, measures) %}
    {%- set column = facet_column({"attribute": attribute}) -%}
    select
        {% for key in keys %} {{ key }}, {% endfor %}
        {% for facet in facets %} {{ facet_column(facet) }}, {% endfor %}
        {% for name in measures %} {{ name }}, {% endfor %}
        unnest({{ column }}) as one_{{ column }}
    from {{ rollup }}
{% endmacro %}

{#-
  A test: counts the entities of every facet's every value, from the links and from a
  rollup. Any row is a value with two counts, or a rollup's lost entity. Two entities that
  swapped values are not caught.
  counted: what one row of the rollup counts as
-#}
{% macro facets_differ(entities, links, attribute_values, rollup, facets, counted) %}
    with
        from_links as (
            select
                attribute_values.attribute_name,
                attribute_values.value_name,
                cast(count(*) as bigint) as entities
            from {{ links }} as links
            inner join
                {{ attribute_values }} as attribute_values
                on links.value_id = attribute_values.value_id
            where
                attribute_values.attribute_name in (
                    {%- for facet in facets %}
                        '{{ facet.attribute }}'{{ ', ' if not loop.last }}
                    {% endfor -%}
                )
            group by attribute_values.attribute_name, attribute_values.value_name
            union all
            select
                'every' as attribute_name,
                'entity' as value_name,
                cast(count(*) as bigint) as entities
            from {{ entities }}
        ),

        from_rollup as (
            {%- for facet in facets %}
                select
                    '{{ facet.attribute }}' as attribute_name,
                    {% if facet.multivalued %} unnest({{ facet_column(facet) }})
                    {% else %} {{ facet_column(facet) }}
                    {% endif %} as value_name,
                    cast(sum({{ counted }}) as bigint) as entities
                from {{ rollup }}
                where {{ facet_column(facet) }} is not null
                group by value_name
                union all
            {%- endfor %}
            select
                'every' as attribute_name,
                'entity' as value_name,
                cast(coalesce(sum({{ counted }}), 0) as bigint) as entities
            from {{ rollup }}
        )

        (
            select attribute_name, value_name, entities
            from from_links
            except
            select attribute_name, value_name, entities
            from from_rollup
        )
    union all
    (
        select attribute_name, value_name, entities
        from from_rollup
        except
        select attribute_name, value_name, entities
        from from_links
    )
{% endmacro %}

{#-
  A test: each key's measures, from the entities and from a rollup added up again. Any
  row is a key with two answers.
  keys: as for the rollup. The test writes them out again, so it can catch a wrong one
-#}
{% macro measures_differ(entities, rollup, keys, measures) %}
    with
        from_entities as (
            select
                {% for name, expression in keys.items() %}
                    {{ expression }}{{ ' as ' ~ name if name != expression }},
                {% endfor %}
                {% for name, measure in measures.items() %}
                    {{ measure[0] }} as {{ name }}{{ ',' if not loop.last }}
                {% endfor %}
            from {{ entities }}
            group by
                {% for expression in keys.values() %}
                    {{ expression }}{{ ',' if not loop.last }}
                {% endfor %}
        ),

        from_rollup as (
            select
                {% for name in keys %} {{ name }}, {% endfor %}
                {% for name, measure in measures.items() %}
                    {{ measure[1] }} ({{ name }}) as {{ name }}{{ ',' if not loop.last }}
                {% endfor %}
            from {{ rollup }}
            group by {% for name in keys %} {{ name }}{{ ',' if not loop.last }} {% endfor %}
        )

        {%- set columns = (keys | list + measures | list) | join(", ") %}

        (
            select {{ columns }}
            from from_entities
            except
            select {{ columns }}
            from from_rollup
        )
    union all
    (
        select {{ columns }}
        from from_rollup
        except
        select {{ columns }}
        from from_entities
    )
{% endmacro %}

{#- A test: counts the entities of each value of a facet, from the links and its members. -#}
{% macro members_differ(links, attribute_values, members, attribute, counted) %}
    with
        from_links as (
            select attribute_values.value_name, cast(count(*) as bigint) as entities
            from {{ links }} as links
            inner join
                {{ attribute_values }} as attribute_values
                on links.value_id = attribute_values.value_id
            where attribute_values.attribute_name = '{{ attribute }}'
            group by attribute_values.value_name
        ),

        from_members as (
            select
                one_{{ facet_column({"attribute": attribute}) }} as value_name,
                cast(sum({{ counted }}) as bigint) as entities
            from {{ members }}
            group by value_name
        )

        (
            select value_name, entities
            from from_links
            except
            select value_name, entities
            from from_members
        )
    union all
    (
        select value_name, entities
        from from_members
        except
        select value_name, entities
        from from_links
    )
{% endmacro %}
