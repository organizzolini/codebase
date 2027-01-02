{#-
  Each year events start in, as the instants its batch runs from and to. The first runs
  from forever, the last to forever, and each to where the next begins.
-#}
{% macro start_years() %}
    select
        case
            when lag(start_year) over years is null
            then '-infinity'
            else concat(start_year, '-01-01')
        end as batch_from,
        coalesce(cast(lead(start_year) over years as text) || '-01-01', 'infinity') as batch_to
    from
        (
            select distinct
                greatest(cast(extract(year from start_local_day) as integer), 1900) as start_year
            from {{ var("analytical_schema") }}.calendar_events
            where start_local_day > date '1800-01-01'
        ) as started
    window years as (order by start_year)
{% endmacro %}
