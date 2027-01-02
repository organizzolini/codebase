{#-
  Stores a model as a DuckLake table, which dbt's Postgres adapter cannot do itself.
  Config, under meta: partition_by and sort_by, lists of expressions.

  Rows are replaced by delete and insert, so readers keep the former rows until the
  commit and never wait. A changed column list, or --full-refresh, rebuilds the table,
  which does make readers wait.

  The transaction is explicit: dbt v2's Postgres adapter commits each statement alone,
  and a reader would find the table empty between the two.
-#}
{% materialization ducklake, adapter='postgres' %}
    {#- v2 leaves a failed model's transaction open, which would fail this one too. -#}
    {% call statement('rollback') %}rollback{% endcall %}

    {%- set settings = config.get('meta', {}) -%}
    {%- set target_relation = this.incorporate(type='table') -%}
    {%- set existing = load_relation(this) -%}

    {{ run_hooks(pre_hooks) }}
    {% call statement('session') %}{{ ducklake_session() }}{% endcall %}
    {% call statement('begin') %}begin{% endcall %}
    {#- One build of a table at a time, whatever started it. -#}
    {% call statement('lock') %}
        select pg_advisory_xact_lock(hashtext('{{ this.schema }}.{{ this.identifier }}'))
    {% endcall %}

    {%- set rebuild = existing is none or flags.FULL_REFRESH -%}
    {%- if not rebuild -%}
        {%- set former = adapter.get_columns_in_relation(existing) | map(attribute='name') | list -%}
        {%- set rebuild = former != (get_columns_in_query(sql) | list) -%}
    {%- endif -%}

    {% if rebuild %}
        {% call statement('drop') %}drop table if exists {{ target_relation }}{% endcall %}
        {% call statement('create') %}
            create table {{ target_relation }} using ducklake as
            select * from (
                {{ sql }}
            ) as model limit 0
        {% endcall %}
        {% for procedure, keys in [('set_partition', settings.get('partition_by')), ('set_sort', settings.get('sort_by'))] if keys %}
            {% call statement('layout') %}
                call ducklake.{{ procedure }}('{{ target_relation }}'::regclass, '{{ keys | join("', '") }}')
            {% endcall %}
        {% endfor %}
    {% else %}
        {% call statement('delete') %}delete from {{ target_relation }}{% endcall %}
    {% endif %}

    {% call statement('main') %}
        insert into {{ target_relation }}
        {{ sql }}
    {% endcall %}
    {% call statement('commit') %}commit{% endcall %}

    {{ run_hooks(post_hooks) }}
    {{ return({'relations': [target_relation]}) }}
{% endmaterialization %}

{#- Caps this session's DuckLake memory and lets it spill, as AnalyticalIngestService does.
    Quoted with apostrophes, since dbt v2 cuts a $$ block at its first semicolon. -#}
{% macro ducklake_session() %}
    do '
    declare
        spill text;
    begin
        perform ducklake.raw_query(format(''SET memory_limit = %L'', current_setting(''duckdb.max_memory'')));
        select configured[''directory'']::text into spill
        from ducklake.query(''SELECT current_setting(''''temp_directory'''') AS directory'') as configured;
        if coalesce(spill, '''') = '''' then
            perform ducklake.raw_query(
                format(''SET temp_directory = %L'', current_setting(''ducklake.default_table_path'') || ''/.spill'')
            );
        end if;
    end
    '
{% endmacro %}
